// 由 scripts/build-addon-clients.mjs 生成；请修改对应 client/client.src.cjs 后重新构建。
window.__ModuleLoader__ = window.__ModuleLoader__ || { modules: {}, load: function (m) { this.modules[m.id] = m.factory; } };
window.__ModuleLoader__.load({
  id: "dsh-workbench-sites",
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

// packages/addons/lib/filter-checklist.cjs
var require_filter_checklist = __commonJS({
  "packages/addons/lib/filter-checklist.cjs"(exports2, module2) {
    "use strict";
    var React2 = require("react");
    var h2 = React2.createElement;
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
      var head = h2(
        "div",
        { className: "wbck-head" },
        h2("span", { className: "wbck-grow" }, title + (total ? " \xB7 " + total : "")),
        !single && selected.length ? h2("span", { className: "wbck-sel" }, selectedText + " " + selected.length + selectedSuffix) : null,
        !single && onSelectAll ? h2("button", {
          type: "button",
          className: "wbck-all",
          title: selectAllText,
          disabled,
          onClick: function() {
            if (disabled) return;
            onSelectAll();
          }
        }, selectAllText) : null,
        !single && !hideClear && (selected.length || query) ? h2("button", {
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
        body = h2("div", { className: "wbck-note", role: "status" }, loading ? loadingText : query ? noMatchText : emptyText);
      } else {
        body = items.map(function(x) {
          var on = selected.indexOf(String(x.id)) >= 0;
          if (single) {
            return h2(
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
              h2("span", { className: "wbck-nm", title: x.name }, x.name),
              x.meta ? h2("span", { className: "wbck-meta" }, x.meta) : null
            );
          }
          return h2(
            "label",
            { key: x.id, className: "wbck-opt" + (on ? " is-on" : "") },
            h2("input", {
              type: "checkbox",
              checked: on,
              disabled: rowDisabled(x.id),
              onChange: function() {
                toggle(x.id);
              }
            }),
            x.dot ? h2("span", {
              className: "wbck-dot",
              style: { background: x.dot },
              "aria-hidden": "true"
            }) : null,
            h2("span", { className: "wbck-nm", title: x.name }, x.name),
            x.meta ? h2("span", { className: "wbck-meta" }, x.meta) : null
          );
        });
        var more = loading ? loadingText : hasMore ? "" : noMoreText;
        if (more) body = body.concat([h2("div", { key: "__more", className: "wbck-more", role: "status" }, more)]);
      }
      return h2(
        "div",
        { className: "wbck", "data-role": "checklist" },
        h2(
          "div",
          { className: "wbck-search" },
          h2("input", {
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
        h2("div", {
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
    var React2 = require("react");
    var h2 = React2.createElement;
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
      var RT = conf.React || React2;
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
      var RT = props.React || React2;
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
      return h2(
        "div",
        { className: classes.root, ref: boxRef },
        h2(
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
        open ? h2(
          "div",
          {
            className: classes.menu,
            role: props.menuRole,
            style: props.menuStyle,
            onClick: props.stopPropagation ? function(e) {
              e.stopPropagation();
            } : void 0
          },
          h2(FilterChecklist, {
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
    var React2 = require("react");
    var h2 = React2.createElement;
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
      return function TagFilter2(props) {
        var api = props.api;
        var ids = props.ids || [];
        var onChange = props.onChange || function() {
        };
        var tx = text(props);
        var namesS = React2.useState({});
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
        React2.useEffect(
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
        return h2(SearchPicker, {
          h: h2,
          React: React2,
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
              h: h2
            });
          } : null
        });
      };
    };
  }
});

// packages/addons/sites/client/ui/tagfilter.cjs
var require_tagfilter = __commonJS({
  "packages/addons/sites/client/ui/tagfilter.cjs"(exports2, module2) {
    var React2 = require("react");
    var h2 = React2.createElement;
    var createTagFilter = require_tag_filter();
    module2.exports = createTagFilter({
      action: "siteTags.search",
      stopPropagation: true,
      classes: { root: "wbs-tagfilter", btn: "wbs-btn", btnOn: "on", menu: "wbs-tagmenu" },
      menuStyle: { width: 260 },
      enabled: function(props) {
        return props.visible !== false;
      },
      text: function(props) {
        var text = props.text || function() {
          return "";
        };
        return {
          label: text("tagFilter"),
          selected: text("tagSelected"),
          all: text("allTags"),
          clear: text("clear"),
          searchPlaceholder: text("tagSearchPlaceholder"),
          empty: text("noTags"),
          noMatch: text("tagNoMatch"),
          loading: text("loadingMore"),
          noMore: text("noMore"),
          remove: text("tagSelected")
        };
      },
      icon: function(props, name, size) {
        return h2(props.Icon, { name, size });
      },
      caret: function(props) {
        return h2(props.Icon, { name: "chevron-down", size: 12 });
      },
      mapPage: function(out, pageNumber) {
        var current = out.current || pageNumber;
        return {
          rows: out.records || [],
          total: out.total || 0,
          page: current,
          hasMore: !!out.hasNext || current * 20 < (out.total || 0)
        };
      },
      renderSelected: function(ctx) {
        if (!ctx.ids.length) return null;
        return h2(
          "div",
          { style: { padding: "0 4px 4px" } },
          h2("div", { className: "wbs-tagmenu-head" }, h2("span", null, ctx.text.selected + " " + ctx.ids.length)),
          ctx.ids.map(function(id) {
            return h2(
              "button",
              {
                key: id,
                className: "wbs-mini",
                style: { justifyContent: "space-between" },
                onClick: function() {
                  ctx.toggle(id);
                }
              },
              h2(
                "span",
                { style: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } },
                ctx.names[String(id)] || "#" + id
              ),
              h2("span", null, "\xD7")
            );
          })
        );
      }
    });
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
      var h2 = props.h;
      var on = props.on === true || props.on === "true";
      var disabled = !!props.disabled;
      var label = props.label || props.title || "";
      return h2(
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

// packages/addons/lib/split-panel.cjs
var require_split_panel = __commonJS({
  "packages/addons/lib/split-panel.cjs"(exports2, module2) {
    "use strict";
    var SPLIT_STYLES = [
      ".wbsplit{display:flex;align-items:stretch;flex:1;min-height:0;min-width:0}",
      ".wbsplit-side{flex:none;min-width:0;min-height:0;display:flex;flex-direction:column}",
      ".wbsplit-handle{flex:none;width:15px;margin:0 1px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--wb-muted,currentColor);cursor:col-resize;display:flex;align-items:center;justify-content:center;opacity:.5;touch-action:none;font:inherit}",
      ".wbsplit-handle::before{content:'';width:2px;height:30px;border-radius:2px;background:currentColor;opacity:.55}",
      ".wbsplit-handle:hover,.wbsplit-handle:focus-visible{opacity:1;background:var(--wb-soft,color-mix(in srgb,currentColor 8%,transparent));outline:0}",
      ".wbsplit-handle:focus-visible{box-shadow:inset 0 0 0 2px var(--wb-accent,currentColor)}",
      ".wbsplit-main{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column}"
    ];
    function SplitPanel(props) {
      var h2 = props.h;
      var min = Number(props.minWidth) > 0 ? Number(props.minWidth) : 180;
      var max = Number(props.maxWidth) > 0 ? Number(props.maxWidth) : 560;
      var width = Math.round(Math.max(min, Math.min(max, Number(props.width) > 0 ? Number(props.width) : min)));
      var collapsed = !!props.collapsed;
      function setWidth(next) {
        if (typeof props.onWidth !== "function") return;
        props.onWidth(Math.round(Math.max(min, Math.min(max, next))));
      }
      function onPointerDown(e) {
        if (e.button !== void 0 && e.button !== 0) return;
        e.preventDefault();
        var startX = e.clientX;
        var startWidth = width;
        var win = typeof window !== "undefined" ? window : null;
        if (!win) return;
        function move(ev) {
          setWidth(startWidth + (ev.clientX - startX));
        }
        function up() {
          win.removeEventListener("pointermove", move);
          win.removeEventListener("pointerup", up);
          win.removeEventListener("pointercancel", up);
          if (typeof document !== "undefined" && document.body) document.body.style.cursor = "";
        }
        if (typeof document !== "undefined" && document.body) document.body.style.cursor = "col-resize";
        win.addEventListener("pointermove", move);
        win.addEventListener("pointerup", up);
        win.addEventListener("pointercancel", up);
      }
      function onKeyDown(e) {
        var step = e.shiftKey ? 48 : 16;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          setWidth(width - step);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          setWidth(width + step);
        } else if (e.key === "Home") {
          e.preventDefault();
          setWidth(min);
        } else if (e.key === "End") {
          e.preventDefault();
          setWidth(max);
        }
      }
      return h2(
        "div",
        { className: "wbsplit" + (collapsed ? " collapsed" : "") },
        collapsed ? null : h2("div", { className: "wbsplit-side", style: { width: width + "px" } }, props.left),
        collapsed ? null : h2("div", {
          className: "wbsplit-handle",
          role: "separator",
          tabIndex: 0,
          "aria-orientation": "vertical",
          "aria-valuenow": width,
          "aria-valuemin": min,
          "aria-valuemax": max,
          title: props.label || "",
          onPointerDown,
          onKeyDown
        }),
        h2("div", { className: "wbsplit-main" }, props.right)
      );
    }
    module2.exports = { SplitPanel, styles: SPLIT_STYLES };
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
    module2.exports = function createOverlay2(options) {
      var opts = options || {};
      var React2 = opts.React || defaultReact;
      var h2 = React2.createElement;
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
        var R = props.React || React2;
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
        return h2(
          "div",
          {
            className: maskClass + (sheet ? " is-sheet" : ""),
            onMouseDown: function(e) {
              var allowed = props.closeOnMask !== void 0 ? props.closeOnMask : closeOnMask(props);
              if (e.target === e.currentTarget && props.onClose && allowed) props.onClose();
            }
          },
          h2(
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
      var h2 = props.h;
      var steps = props.steps || [];
      var current = props.current || 0;
      var maxVisited = props.maxVisited === void 0 ? current : props.maxVisited;
      var invalid = props.invalid || {};
      var disabled = !!props.disabled;
      var label = props.label || "\u6B65\u9AA4";
      return h2(
        "nav",
        { className: "wbctl-steps" + (props.className ? " " + props.className : ""), "aria-label": label },
        h2(
          "ol",
          { className: "wbctl-step-list" },
          steps.map(function(step, index) {
            var state = stepState(index, current, maxVisited);
            var canJump = !disabled && typeof props.onJump === "function" && state !== "current" && state !== "todo";
            var isInvalid = !!invalid[index] || !!invalid[step.key];
            return h2(
              "li",
              { key: step.key || index, className: "wbctl-step-item" },
              h2(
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
                h2("span", { className: "wbctl-step-index", "aria-hidden": "true" }, state === "done" ? "\u2713" : String(index + 1)),
                h2("span", { className: "wbctl-step-label" }, step.label),
                step.hint ? h2("span", { className: "wbctl-step-hint" }, step.hint) : null,
                step.optional ? h2("span", { className: "wbctl-step-opt" }, "\u53EF\u9009") : null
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
      var React2 = opts.React || defaultReact;
      var h2 = React2.createElement;
      var dialogClass = ((opts.dialogClass || "") + " wbctl-dialog").trim();
      var maskClass = ((opts.maskClass || "") + " wbctl-mask").trim();
      var Overlay = overlayFactory(
        Object.assign({}, opts, {
          React: React2,
          dialogClass,
          maskClass,
          // 首焦点由外壳送进对话框，字段由 focusStep 负责，避免打开瞬间落进第一个输入框。
          autoFocusDialog: opts.autoFocusDialog !== false
        })
      );
      function StagedDialog(props) {
        var R = props.React || React2;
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
        return h2(
          Overlay,
          props,
          count > 1 ? h2(stepper.Steps, {
            h: h2,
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
          h2(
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
            current ? current.render(h2, props) : null
          ),
          props.footerExtra || null,
          shownError ? h2("div", { className: "wbctl-dialog-err", role: "alert" }, shownError) : null,
          h2(
            "div",
            { className: "wbctl-dialog-foot" },
            count > 1 ? h2("span", { className: "wbctl-dialog-progress" }, index + 1 + " / " + count) : null,
            props.footerNote ? h2("span", { className: "wbctl-dialog-note" }, props.footerNote) : null,
            h2("span", { className: "wbctl-dialog-spacer" }),
            index > 0 ? h2(
              "button",
              { type: "button", className: "wbctl-btn", onClick: back, disabled: busy },
              props.backText || "\u4E0A\u4E00\u6B65"
            ) : null,
            h2("button", { type: "button", className: "wbctl-btn", onClick: cancel, disabled: busy }, props.cancelText || "\u53D6\u6D88"),
            h2(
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
      var h2 = props.h, p = props.prefix, en = props.lang === "en";
      var month = props.month, cells = [];
      var offset = toUTC(month + "-01").getUTCDay();
      var count = daysInMonth(month);
      var i;
      for (i = 0; i < offset; i++) cells.push(h2("span", { key: "e" + i, "aria-hidden": "true" }));
      for (i = 1; i <= count; i++) {
        var day = month + "-" + pad(i);
        var disabled = !clampDay(day, props.min, props.max);
        var selected = props.isSelected ? props.isSelected(day) : false;
        var between = props.isBetween ? props.isBetween(day) : false;
        cells.push(h2("button", {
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
      return h2(
        "div",
        { className: p + "-dp-cal", role: "group", "aria-label": en ? "Calendar" : "\u65E5\u5386" },
        h2(
          "div",
          { className: p + "-dp-head" },
          h2("button", { type: "button", className: p + "-dp-nav", "aria-label": en ? "Previous month" : "\u4E0A\u4E2A\u6708", onClick: function() {
            props.onMove(shiftMonth(month, -1), "");
          } }, "\u2039"),
          h2("strong", { className: p + "-dp-title", "aria-live": "polite" }, monthLabel(month, en)),
          h2("button", { type: "button", className: p + "-dp-nav", "aria-label": en ? "Next month" : "\u4E0B\u4E2A\u6708", onClick: function() {
            props.onMove(shiftMonth(month, 1), "");
          } }, "\u203A")
        ),
        h2(
          "div",
          { className: p + "-dp-weekdays", "aria-hidden": "true" },
          (en ? ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] : ["\u65E5", "\u4E00", "\u4E8C", "\u4E09", "\u56DB", "\u4E94", "\u516D"]).map(function(w) {
            return h2("span", { key: w }, w);
          })
        ),
        h2("div", { className: p + "-dp-grid" }, cells)
      );
    }
    function DatePicker(props) {
      var c = ctx(props), R = c.R, h2 = c.h;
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
      return h2(
        "div",
        { className: p + "-dp" + (props.className ? " " + props.className : ""), ref: root },
        h2(
          "div",
          { className: p + "-dp-field" },
          h2(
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
            h2("span", { className: p + "-dp-glyph", "aria-hidden": "true" }),
            h2("span", { className: p + "-dp-value" + (value ? "" : " is-empty") }, value || props.placeholder || (en ? "Pick a date" : "\u9009\u62E9\u65E5\u671F"))
          ),
          value && !props.disabled && props.clearable !== false ? h2("button", { type: "button", className: p + "-dp-clear", "aria-label": en ? "Clear date" : "\u6E05\u9664\u65E5\u671F", onClick: function() {
            if (props.onChange) props.onChange("");
          } }, "\xD7") : null
        ),
        open ? h2(
          "div",
          { className: p + "-dp-pop", role: "dialog", "aria-modal": "false", "aria-label": props.label || (en ? "Pick a date" : "\u9009\u62E9\u65E5\u671F") },
          h2(Calendar, { h: h2, prefix: p, lang: props.lang, month, min: props.min, max: props.max, onMove: function(m) {
            setMonth(m);
          }, isSelected: function(d) {
            return d === value;
          }, onPick: pick }),
          h2(
            "div",
            { className: p + "-dp-foot" },
            h2("button", { type: "button", className: p + "-dp-link", onClick: function() {
              pick(todayISO());
            } }, en ? "Today" : "\u4ECA\u5929"),
            props.min || props.max ? h2("span", { className: p + "-dp-hint" }, [props.min, props.max].filter(Boolean).join(" \u2014 ")) : null
          )
        ) : null
      );
    }
    function RangePicker(props) {
      var c = ctx(props), R = c.R, h2 = c.h;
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
      return h2(
        "div",
        { className: p + "-dr" + (props.className ? " " + props.className : ""), ref: root },
        h2(
          "div",
          { className: p + "-dp-field" },
          h2(
            "button",
            {
              type: "button",
              className: p + "-dp-trigger",
              "aria-haspopup": "dialog",
              "aria-expanded": open,
              "aria-label": (props.label || (en ? "Date range" : "\u65E5\u671F\u8303\u56F4")) + ": " + summary,
              onClick: toggle
            },
            h2("span", { className: p + "-dp-glyph", "aria-hidden": "true" }),
            h2("span", { className: p + "-dp-value" + (from || to ? "" : " is-empty") }, summary)
          ),
          (from || to) && props.clearable !== false ? h2("button", { type: "button", className: p + "-dp-clear", "aria-label": en ? "Clear range" : "\u6E05\u9664\u8303\u56F4", onClick: function() {
            apply({ from: "", to: "" });
          } }, "\xD7") : null
        ),
        open ? h2(
          "div",
          { className: p + "-dp-pop", role: "dialog", "aria-modal": "false", "aria-label": props.label || (en ? "Date range" : "\u65E5\u671F\u8303\u56F4") },
          h2(Calendar, {
            h: h2,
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
          h2(
            "p",
            { className: p + "-dp-hint", role: "status" },
            start ? en ? "Start " + start + " \xB7 pick the end date" : "\u8D77\u59CB " + start + " \xB7 \u8BF7\u9009\u62E9\u7ED3\u675F\u65E5\u671F" : en ? "Pick start, then end date" : "\u5148\u9009\u5F00\u59CB\u65E5\u671F\uFF0C\u518D\u9009\u7ED3\u675F\u65E5\u671F"
          ),
          start ? h2(
            "div",
            { className: p + "-dp-acts" },
            h2("button", { type: "button", className: p + "-dp-link", onClick: function() {
              apply({ from: start, to: "" });
            } }, en ? "Only start" : "\u4EC5\u8D77\u59CB\u65E5\u671F"),
            h2("button", { type: "button", className: p + "-dp-link", onClick: function() {
              apply({ from: "", to: start });
            } }, en ? "Only end" : "\u4EC5\u622A\u6B62\u65E5\u671F")
          ) : null,
          h2(
            "div",
            { className: p + "-dp-foot" },
            h2("button", { type: "button", className: p + "-dp-link", onClick: function() {
              setOpen(false);
              setStart("");
            } }, en ? "Cancel" : "\u53D6\u6D88")
          )
        ) : null
      );
    }
    function MonthPicker(props) {
      var c = ctx(props), R = c.R, h2 = c.h;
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
        months.push(h2("button", {
          key,
          type: "button",
          "data-month": key,
          "aria-pressed": key === value,
          className: p + "-dp-day" + (key === value ? " is-on" : "") + (key === monthKey(todayISO()) ? " is-today" : ""),
          onClick: pick.bind(null, key)
        }, en ? MONTH_EN[m - 1] : m + "\u6708"));
      }
      return h2(
        "div",
        { className: p + "-dp" + (props.className ? " " + props.className : ""), ref: root },
        h2(
          "div",
          { className: p + "-dp-field" },
          h2(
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
            h2("span", { className: p + "-dp-glyph", "aria-hidden": "true" }),
            h2("span", { className: p + "-dp-value" + (value ? "" : " is-empty") }, value ? monthLabel(value, en) : props.placeholder || (en ? "Pick a month" : "\u9009\u62E9\u6708\u4EFD"))
          ),
          value && props.clearable !== false ? h2("button", { type: "button", className: p + "-dp-clear", "aria-label": en ? "Clear month" : "\u6E05\u9664\u6708\u4EFD", onClick: function() {
            if (props.onChange) props.onChange("");
          } }, "\xD7") : null
        ),
        open ? h2(
          "div",
          { className: p + "-dp-pop is-months", role: "dialog", "aria-modal": "false", "aria-label": props.label || (en ? "Pick a month" : "\u9009\u62E9\u6708\u4EFD") },
          h2(
            "div",
            { className: p + "-dp-head" },
            h2("button", { type: "button", className: p + "-dp-nav", "aria-label": en ? "Previous year" : "\u4E0A\u4E00\u5E74", onClick: function() {
              setYear(year - 1);
            } }, "\u2039"),
            h2("strong", { className: p + "-dp-title", "aria-live": "polite" }, en ? String(year) : year + "\u5E74"),
            h2("button", { type: "button", className: p + "-dp-nav", "aria-label": en ? "Next year" : "\u4E0B\u4E00\u5E74", onClick: function() {
              setYear(year + 1);
            } }, "\u203A")
          ),
          h2("div", { className: p + "-dp-months" }, months),
          h2(
            "div",
            { className: p + "-dp-foot" },
            h2("button", { type: "button", className: p + "-dp-link", onClick: function() {
              pick(monthKey(todayISO()));
            } }, en ? "This month" : "\u672C\u6708"),
            h2("button", { type: "button", className: p + "-dp-link", onClick: function() {
              setOpen(false);
            } }, en ? "Cancel" : "\u53D6\u6D88")
          )
        ) : null
      );
    }
    function InlineCalendar(props) {
      var c = ctx(props), R = c.R, h2 = c.h;
      var p = props.prefix;
      var value = validDate(props.value) ? props.value : "";
      var monthS = R.useState(monthKey(props.month || value || props.max || todayISO())), month = monthS[0], setMonth = monthS[1];
      return h2(
        "div",
        { className: p + "-dp is-inline" },
        h2(Calendar, {
          h: h2,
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
        props.footer ? h2("div", { className: p + "-dp-foot" }, props.footer) : null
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
    var React2 = require("react");
    var h2 = React2.createElement;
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
        return h2(C, { size: size || 13, strokeWidth: 2, "aria-hidden": "true", className: prefix + "-ico" });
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
        return h2(
          "section",
          { className: cls },
          props.title || props.right ? h2(
            "div",
            { className: prefix + "-chead" },
            h2("span", { className: prefix + "-ctitle" }, props.title),
            props.note ? h2("span", { className: prefix + "-cnote" }, props.note) : null,
            props.right ? h2("span", { style: { marginLeft: "auto" } }, props.right) : null
          ) : null,
          props.children
        );
      }
      function Kpi(props) {
        var tone = props.tone ? " " + prefix + "-" + props.tone : "";
        return h2(
          "div",
          { className: prefix + "-kpi" + tone },
          h2("div", { className: prefix + "-kpi-l" }, ico(props.icon, 13), props.label),
          h2(
            "div",
            { className: prefix + "-kpi-v" },
            props.value === null || props.value === void 0 ? "\u2014" : typeof props.value === "number" ? num(props.lang, props.value) : props.value,
            props.unit ? h2("span", { className: prefix + "-kpi-u" }, props.unit) : null
          ),
          props.hint ? h2("div", { className: prefix + "-kpi-h" }, props.hint) : null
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
        return h2(
          "div",
          { className: prefix + "-donut" },
          h2(
            "svg",
            { width: size, height: size, viewBox: "0 0 " + size + " " + size, role: "img", "aria-label": aria },
            h2("circle", { cx: size / 2, cy: size / 2, r, fill: "none", stroke: "var(--dsw-alias-bg-skeleton)", strokeWidth: 18 }),
            total > 0 ? data.map(function(d, i) {
              var len = Number(d.count) / total * c;
              var seg = h2("circle", {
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
              }, h2("title", null, d.label + "\uFF1A" + d.count + (showNote && d.note ? "\uFF08" + d.note + "\uFF09" : "")));
              offset += len;
              return seg;
            }) : null,
            h2("text", { x: size / 2, y: size / 2 - 2, textAnchor: "middle", fill: "var(--dsw-alias-label-primary)", fontSize: 24, fontWeight: 650 }, num(props.lang, total)),
            h2("text", { x: size / 2, y: size / 2 + 18, textAnchor: "middle", fill: "var(--dsw-alias-label-tertiary)", fontSize: 11 }, props.centerLabel || "")
          ),
          h2("div", { className: prefix + "-legend" }, (props.data || []).map(function(d, i) {
            return h2(
              "div",
              { key: d.key || d.label || i, className: prefix + "-leg" },
              h2("span", { className: prefix + "-dot", style: { background: d.color || COLORS[i % COLORS.length] } }),
              h2("span", null, d.label, showNote && d.note ? h2("i", { className: prefix + "-leg-note" }, "\xB7 " + d.note) : null),
              h2("b", null, num(props.lang, d.count))
            );
          }))
        );
      }
      function BarList(props) {
        var data = props.data || [];
        var max = Number(props.max || 0) || data.reduce(function(m, d) {
          return Math.max(m, Number(d.value || 0));
        }, 0) || 1;
        return h2("div", { className: prefix + "-bars" }, data.map(function(d, i) {
          var v = Number(d.value || 0);
          return h2(
            "div",
            { key: d.key || d.label || i, className: prefix + "-bar" },
            h2("span", { className: prefix + "-bar-l", title: d.title || d.label }, d.label),
            h2("span", { className: prefix + "-bar-t" }, h2("span", { className: prefix + "-bar-f", style: { width: Math.max(2, v / max * 100) + "%", background: d.color || props.color || COLORS[0] } })),
            h2("span", { className: prefix + "-bar-v" }, props.format ? props.format(v) : num(props.lang, v))
          );
        }));
      }
      function StackedRows(props) {
        var rows = props.rows || [];
        var keys = props.keys || [];
        return h2("div", { className: prefix + "-stack" }, rows.map(function(row, ri) {
          var total = Number(row.total || 0) || 1;
          return h2(
            "div",
            { key: row.key || ri },
            h2("div", { className: prefix + "-srow-l" }, h2("span", null, row.label), h2("b", null, num(props.lang, row.total))),
            h2("div", { className: prefix + "-strack" }, keys.map(function(k, i) {
              var v = Number(row.parts && row.parts[k.key] || 0);
              if (v <= 0) return null;
              return h2("span", {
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
        if (typeof React2.useRef !== "function" || typeof React2.useEffect !== "function") return [null, 0];
        var state = React2.useState(0);
        var ref = React2.useRef(null);
        var setWidth = state[1];
        var useIso = React2.useLayoutEffect || React2.useEffect;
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
        if (!data.length) return h2("div", { className: prefix + "-empty" }, props.emptyText || "\u6682\u65E0\u6570\u636E");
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
          children.push(h2("rect", {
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
            children.push(h2("rect", {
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
          children.push(h2(
            "g",
            { key: "t" + ti },
            h2("line", { x1: left, x2: width - right, y1: y(v), y2: y(v), stroke: "var(--dsw-alias-border-l1)", strokeWidth: 1 }),
            h2("text", { x: left - 8, y: y(v) + 3, textAnchor: "end", fontSize: 11, fill: "var(--dsw-alias-label-tertiary)" }, fmt(v))
          ));
        });
        if (active !== null && data[active]) {
          children.push(h2("line", {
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
            children.push(h2("polyline", {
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
            children.push(h2("circle", {
              key: "dot" + s.key + di,
              cx: x(di),
              cy: y(d[s.key]),
              fill: color,
              r: di === active ? 5 : 3,
              className: prefix + "-trend-dot" + (di === active ? " is-hot" : "")
            }, h2("title", null, labelOf(d, di) + " \xB7 " + s.label + " " + fmt(d[s.key]) + (props.note ? " \xB7 " + props.note(d) : ""))));
          });
        });
        function labelOf(d, di) {
          if (typeof props.label === "function") return props.label(d, di);
          return String(d.bucket === void 0 ? di + 1 : d.bucket).slice(5);
        }
        labelIdx.forEach(function(di) {
          children.push(h2("text", { key: "x" + di, x: x(di), y: height - 8, textAnchor: "middle", fontSize: 11, fill: "var(--dsw-alias-label-tertiary)" }, labelOf(data[di], di)));
        });
        var legend = props.showLegend === false ? null : h2("div", { className: prefix + "-tlegend" }, series.map(function(s, si) {
          var off = !!(visible && visible[s.key] === false);
          var color = s.color || COLORS[si % COLORS.length];
          var inner = [h2("span", { key: "d", className: prefix + "-dot", style: { background: color } }), s.label];
          if (typeof props.onToggle !== "function") {
            return h2("span", { key: s.key, className: prefix + "-tleg-item" + (off ? " off" : "") }, inner);
          }
          return h2("button", {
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
        return h2(
          "div",
          { className: prefix + "-trend-wrap", ref: size[0] },
          h2("svg", { className: prefix + "-trend", viewBox: "0 0 " + width + " " + height, width, height, role: "img", "aria-label": aria }, children),
          legend
        );
      }
      function Histogram(props) {
        var data = props.data || [];
        var max = data.reduce(function(m, d) {
          return Math.max(m, Number(d.count || 0));
        }, 0) || 1;
        return h2(
          "div",
          { className: prefix + "-hist", role: "img", "aria-label": props.aria || data.map(function(d) {
            return d.label + " " + d.count;
          }).join("\uFF0C") },
          data.map(function(d, i) {
            return h2(
              "div",
              { key: d.key || d.label || i, className: prefix + "-hbar", title: d.label + "\uFF1A" + d.count },
              h2("span", { className: prefix + "-hbar-v" }, num(props.lang, d.count)),
              h2("span", { className: prefix + "-hbar-f", style: { height: Math.max(2, Number(d.count || 0) / max * 100) + "%", background: d.color || props.color || COLORS[0] } }),
              h2("span", { className: prefix + "-hbar-l" }, d.label)
            );
          })
        );
      }
      function DataTable(props) {
        var cols = props.columns || [];
        var rows = props.rows || [];
        if (!rows.length) return h2("div", { className: prefix + "-empty" }, props.empty || "\u6682\u65E0\u6570\u636E");
        return h2("div", { className: prefix + "-table-scroll", tabIndex: 0, role: "region", "aria-label": props.lang === "en" ? "Data table" : "\u6570\u636E\u8868\u683C" }, h2(
          "table",
          { className: prefix + "-table" },
          h2("thead", null, h2("tr", null, cols.map(function(c) {
            return h2("th", { key: c.key, className: c.num ? prefix + "-num" : "" }, c.label);
          }))),
          h2("tbody", null, rows.map(function(row, ri) {
            return h2("tr", { key: row.id || row.key || ri }, cols.map(function(c) {
              return h2("td", { key: c.key, className: c.num ? prefix + "-num" : "" }, c.render ? c.render(row) : row[c.key]);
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
        return h2(
          "div",
          { className: prefix + "-stoolbar" },
          h2("div", { className: prefix + "-seg", role: "group", "aria-label": props.aria || "\u65F6\u95F4\u8303\u56F4" }, (props.options || []).map(function(o) {
            return h2("button", {
              key: o.key,
              type: "button",
              className: o.key === props.value ? prefix + "-on" : "",
              "aria-pressed": !!props.value && o.key === props.value,
              onClick: function() {
                props.onChange(o.key);
              }
            }, o.label);
          })),
          h2(
            "div",
            { className: prefix + "-range", role: "group", "aria-label": props.customAria || "\u81EA\u5B9A\u4E49\u65E5\u671F\u8303\u56F4" },
            h2(DP.RangePicker, {
              React: React2,
              h: h2,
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
            from || to ? h2("button", {
              type: "button",
              className: prefix + "-clear",
              "aria-label": props.clearLabel || "\u6E05\u9664\u81EA\u5B9A\u4E49\u8303\u56F4",
              title: props.clearLabel || "\u6E05\u9664\u81EA\u5B9A\u4E49\u8303\u56F4",
              onClick: function() {
                if (props.onCustomClear) props.onCustomClear();
              }
            }, "\xD7") : null
          ),
          props.customHint ? h2("span", { className: prefix + "-hint", role: "status" }, props.customHint) : null,
          h2("button", { type: "button", className: prefix + "-ghost", disabled: !!props.loading, onClick: props.onRefresh }, ico("refresh", 13), props.refreshLabel || "\u5237\u65B0"),
          h2("span", { className: prefix + "-muted" }, props.generatedAt ? (props.timeLabel || "\u622A\u81F3") + " " + timeText(props.generatedAt) : ""),
          props.right ? h2("span", { style: { marginLeft: "auto" } }, props.right) : null
        );
      }
      function Empty(props) {
        return h2("div", { className: prefix + "-empty" }, props.text || "\u6682\u65E0\u6570\u636E");
      }
      function Skeleton() {
        return h2(
          "div",
          { className: prefix + "-sgrid" },
          h2("div", { className: prefix + "-kpis" }, [0, 1, 2, 3].map(function(i) {
            return h2(
              "div",
              { key: i, className: prefix + "-kpi" },
              h2("div", { className: prefix + "-sk", style: { width: "40%" } }),
              h2("div", { className: prefix + "-sk", style: { width: "65%", height: 26 } })
            );
          })),
          [0, 1].map(function(i) {
            return h2(
              "div",
              { key: "c" + i, className: prefix + "-scard " + prefix + "-span-6" },
              h2("div", { className: prefix + "-sk", style: { width: "30%" } }),
              h2("div", { className: prefix + "-sk", style: { height: 120 } })
            );
          })
        );
      }
      function ErrorBar(props) {
        return h2(
          "div",
          { className: prefix + "-err", role: "alert" },
          h2("span", null, props.message),
          props.onRetry ? h2("button", { type: "button", className: prefix + "-ghost", onClick: props.onRetry }, props.retryLabel || "\u91CD\u8BD5") : null
        );
      }
      function Warnings(props) {
        var items = props.items || [];
        if (!items.length) return null;
        return h2("div", { className: prefix + "-warn", role: "status" }, items.map(function(w) {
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

// packages/addons/lib/icon-label.cjs
var require_icon_label = __commonJS({
  "packages/addons/lib/icon-label.cjs"(exports2, module2) {
    "use strict";
    var VISUALLY_HIDDEN = "position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
    module2.exports = function iconLabel(h2, Icon2, text, options) {
      var opts = options || {};
      var cls = "wb-icon-label" + (opts.short ? " wb-icon-label-short" : "") + (Icon2 ? "" : " wb-icon-label-fallback");
      return h2(
        "span",
        { className: cls, title: typeof text === "string" ? text : void 0 },
        Icon2 ? h2(Icon2, { size: 14, strokeWidth: 2, "aria-hidden": true, focusable: false }) : null,
        h2("span", { className: "wb-icon-label-text" }, text)
      );
    };
    module2.exports.styles = ".wb-icon-label{display:inline-flex;align-items:center;gap:5px;max-width:100%;vertical-align:middle;text-align:start}.wb-icon-label>svg{flex:none}.wb-icon-label>span{min-width:0;overflow-wrap:anywhere}button .wb-icon-label:not(.wb-icon-label-fallback) .wb-icon-label-text{" + VISUALLY_HIDDEN + "}button .wb-icon-label.wb-icon-label-short .wb-icon-label-text{position:static;width:auto;height:auto;margin:0;overflow:visible;clip-path:none;white-space:normal}";
  }
});

// packages/addons/lib/icons.cjs
var require_icons = __commonJS({
  "packages/addons/lib/icons.cjs"(exports2, module2) {
    "use strict";
    var h2 = require("react").createElement;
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
        return h2(C, attrs);
      }
      var set = { ICONS, Icon: Icon2 };
      set.label = function(name, text, options2) {
        return require_icon_label()(h2, function NamedIcon(props) {
          return h2(Icon2, Object.assign({ name }, props));
        }, text, options2);
      };
      if (opts.tabIcon) {
        set.tabIcon = function(name) {
          return function TabIcon() {
            return h2(Icon2, { name, size: 14 });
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/x.mjs
var x_exports = {};
__export(x_exports, {
  __iconData: () => __iconData,
  default: () => X
});
var __iconData, X;
var init_x = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/x.mjs"() {
    init_createLucideIcon();
    __iconData = {
      name: "x",
      size: 24,
      node: [
        ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
        ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
      ]
    };
    __iconData.node;
    X = createLucideIcon(__iconData);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/plus.mjs
var plus_exports = {};
__export(plus_exports, {
  __iconData: () => __iconData2,
  default: () => Plus
});
var __iconData2, Plus;
var init_plus = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/plus.mjs"() {
    init_createLucideIcon();
    __iconData2 = {
      name: "plus",
      size: 24,
      node: [
        ["path", { d: "M5 12h14", key: "1ays0h" }],
        ["path", { d: "M12 5v14", key: "s699le" }]
      ]
    };
    __iconData2.node;
    Plus = createLucideIcon(__iconData2);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/check.mjs
var check_exports = {};
__export(check_exports, {
  __iconData: () => __iconData3,
  default: () => Check
});
var __iconData3, Check;
var init_check = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/check.mjs"() {
    init_createLucideIcon();
    __iconData3 = {
      name: "check",
      size: 24,
      node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
    };
    __iconData3.node;
    Check = createLucideIcon(__iconData3);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/pencil.mjs
var pencil_exports = {};
__export(pencil_exports, {
  __iconData: () => __iconData4,
  default: () => Pencil
});
var __iconData4, Pencil;
var init_pencil = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/pencil.mjs"() {
    init_createLucideIcon();
    __iconData4 = {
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
    __iconData4.node;
    Pencil = createLucideIcon(__iconData4);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash.mjs
var __iconData5, Trash;
var init_trash = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash.mjs"() {
    init_createLucideIcon();
    __iconData5 = {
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
    __iconData5.node;
    Trash = createLucideIcon(__iconData5);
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder.mjs
var folder_exports = {};
__export(folder_exports, {
  __iconData: () => __iconData6,
  default: () => Folder
});
var __iconData6, Folder;
var init_folder = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder.mjs"() {
    init_createLucideIcon();
    __iconData6 = {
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
    __iconData6.node;
    Folder = createLucideIcon(__iconData6);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder-open.mjs
var folder_open_exports = {};
__export(folder_open_exports, {
  __iconData: () => __iconData7,
  default: () => FolderOpen
});
var __iconData7, FolderOpen;
var init_folder_open = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder-open.mjs"() {
    init_createLucideIcon();
    __iconData7 = {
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
    __iconData7.node;
    FolderOpen = createLucideIcon(__iconData7);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder-plus.mjs
var folder_plus_exports = {};
__export(folder_plus_exports, {
  __iconData: () => __iconData8,
  default: () => FolderPlus
});
var __iconData8, FolderPlus;
var init_folder_plus = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder-plus.mjs"() {
    init_createLucideIcon();
    __iconData8 = {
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
    __iconData8.node;
    FolderPlus = createLucideIcon(__iconData8);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder-tree.mjs
var folder_tree_exports = {};
__export(folder_tree_exports, {
  __iconData: () => __iconData9,
  default: () => FolderTree
});
var __iconData9, FolderTree;
var init_folder_tree = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder-tree.mjs"() {
    init_createLucideIcon();
    __iconData9 = {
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
    __iconData9.node;
    FolderTree = createLucideIcon(__iconData9);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/house.mjs
var house_exports = {};
__export(house_exports, {
  __iconData: () => __iconData10,
  default: () => House
});
var __iconData10, House;
var init_house = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/house.mjs"() {
    init_createLucideIcon();
    __iconData10 = {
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
    __iconData10.node;
    House = createLucideIcon(__iconData10);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/link-2.mjs
var link_2_exports = {};
__export(link_2_exports, {
  __iconData: () => __iconData11,
  default: () => Link2
});
var __iconData11, Link2;
var init_link_2 = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/link-2.mjs"() {
    init_createLucideIcon();
    __iconData11 = {
      name: "link-2",
      size: 24,
      node: [
        ["path", { d: "M9 17H7A5 5 0 0 1 7 7h2", key: "8i5ue5" }],
        ["path", { d: "M15 7h2a5 5 0 1 1 0 10h-2", key: "1b9ql8" }],
        ["line", { x1: "8", x2: "16", y1: "12", y2: "12", key: "1jonct" }]
      ]
    };
    __iconData11.node;
    Link2 = createLucideIcon(__iconData11);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/tag.mjs
var tag_exports = {};
__export(tag_exports, {
  __iconData: () => __iconData12,
  default: () => Tag
});
var __iconData12, Tag;
var init_tag = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/tag.mjs"() {
    init_createLucideIcon();
    __iconData12 = {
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
    __iconData12.node;
    Tag = createLucideIcon(__iconData12);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/star.mjs
var star_exports = {};
__export(star_exports, {
  __iconData: () => __iconData13,
  default: () => Star
});
var __iconData13, Star;
var init_star = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/star.mjs"() {
    init_createLucideIcon();
    __iconData13 = {
      name: "star",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z",
            key: "r04s7s"
          }
        ]
      ]
    };
    __iconData13.node;
    Star = createLucideIcon(__iconData13);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/search.mjs
var search_exports = {};
__export(search_exports, {
  __iconData: () => __iconData14,
  default: () => Search
});
var __iconData14, Search;
var init_search = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/search.mjs"() {
    init_createLucideIcon();
    __iconData14 = {
      name: "search",
      size: 24,
      node: [
        ["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }],
        ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }]
      ]
    };
    __iconData14.node;
    Search = createLucideIcon(__iconData14);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs
var refresh_cw_exports = {};
__export(refresh_cw_exports, {
  __iconData: () => __iconData15,
  default: () => RefreshCw
});
var __iconData15, RefreshCw;
var init_refresh_cw = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs"() {
    init_createLucideIcon();
    __iconData15 = {
      name: "refresh-cw",
      size: 24,
      node: [
        ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
        ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
        ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
        ["path", { d: "M8 16H3v5", key: "1cv678" }]
      ]
    };
    __iconData15.node;
    RefreshCw = createLucideIcon(__iconData15);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chevron-left.mjs
var chevron_left_exports = {};
__export(chevron_left_exports, {
  __iconData: () => __iconData16,
  default: () => ChevronLeft
});
var __iconData16, ChevronLeft;
var init_chevron_left = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chevron-left.mjs"() {
    init_createLucideIcon();
    __iconData16 = {
      name: "chevron-left",
      size: 24,
      node: [["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]
    };
    __iconData16.node;
    ChevronLeft = createLucideIcon(__iconData16);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chevron-right.mjs
var chevron_right_exports = {};
__export(chevron_right_exports, {
  __iconData: () => __iconData17,
  default: () => ChevronRight
});
var __iconData17, ChevronRight;
var init_chevron_right = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chevron-right.mjs"() {
    init_createLucideIcon();
    __iconData17 = {
      name: "chevron-right",
      size: 24,
      node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
    };
    __iconData17.node;
    ChevronRight = createLucideIcon(__iconData17);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chevron-down.mjs
var chevron_down_exports = {};
__export(chevron_down_exports, {
  __iconData: () => __iconData18,
  default: () => ChevronDown
});
var __iconData18, ChevronDown;
var init_chevron_down = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chevron-down.mjs"() {
    init_createLucideIcon();
    __iconData18 = {
      name: "chevron-down",
      size: 24,
      node: [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]]
    };
    __iconData18.node;
    ChevronDown = createLucideIcon(__iconData18);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/arrow-up.mjs
var arrow_up_exports = {};
__export(arrow_up_exports, {
  __iconData: () => __iconData19,
  default: () => ArrowUp
});
var __iconData19, ArrowUp;
var init_arrow_up = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/arrow-up.mjs"() {
    init_createLucideIcon();
    __iconData19 = {
      name: "arrow-up",
      size: 24,
      node: [
        ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
        ["path", { d: "M12 19V5", key: "x0mq9r" }]
      ]
    };
    __iconData19.node;
    ArrowUp = createLucideIcon(__iconData19);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/arrow-down.mjs
var arrow_down_exports = {};
__export(arrow_down_exports, {
  __iconData: () => __iconData20,
  default: () => ArrowDown
});
var __iconData20, ArrowDown;
var init_arrow_down = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/arrow-down.mjs"() {
    init_createLucideIcon();
    __iconData20 = {
      name: "arrow-down",
      size: 24,
      node: [
        ["path", { d: "M12 5v14", key: "s699le" }],
        ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
      ]
    };
    __iconData20.node;
    ArrowDown = createLucideIcon(__iconData20);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/arrow-up-down.mjs
var arrow_up_down_exports = {};
__export(arrow_up_down_exports, {
  __iconData: () => __iconData21,
  default: () => ArrowUpDown
});
var __iconData21, ArrowUpDown;
var init_arrow_up_down = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/arrow-up-down.mjs"() {
    init_createLucideIcon();
    __iconData21 = {
      name: "arrow-up-down",
      size: 24,
      node: [
        ["path", { d: "m21 16-4 4-4-4", key: "f6ql7i" }],
        ["path", { d: "M17 20V4", key: "1ejh1v" }],
        ["path", { d: "m3 8 4-4 4 4", key: "11wl7u" }],
        ["path", { d: "M7 4v16", key: "1glfcx" }]
      ]
    };
    __iconData21.node;
    ArrowUpDown = createLucideIcon(__iconData21);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/key-round.mjs
var key_round_exports = {};
__export(key_round_exports, {
  __iconData: () => __iconData22,
  default: () => KeyRound
});
var __iconData22, KeyRound;
var init_key_round = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/key-round.mjs"() {
    init_createLucideIcon();
    __iconData22 = {
      name: "key-round",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",
            key: "1s6t7t"
          }
        ],
        ["circle", { cx: "16.5", cy: "7.5", r: ".5", fill: "currentColor", key: "w0ekpg" }]
      ]
    };
    __iconData22.node;
    KeyRound = createLucideIcon(__iconData22);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/lock.mjs
var lock_exports = {};
__export(lock_exports, {
  __iconData: () => __iconData23,
  default: () => Lock
});
var __iconData23, Lock;
var init_lock = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/lock.mjs"() {
    init_createLucideIcon();
    __iconData23 = {
      name: "lock",
      size: 24,
      node: [
        ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
        ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4", key: "fwvmzm" }]
      ]
    };
    __iconData23.node;
    Lock = createLucideIcon(__iconData23);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/eye.mjs
var eye_exports = {};
__export(eye_exports, {
  __iconData: () => __iconData24,
  default: () => Eye
});
var __iconData24, Eye;
var init_eye = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/eye.mjs"() {
    init_createLucideIcon();
    __iconData24 = {
      name: "eye",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
            key: "1nclc0"
          }
        ],
        ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }]
      ]
    };
    __iconData24.node;
    Eye = createLucideIcon(__iconData24);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/eye-off.mjs
var eye_off_exports = {};
__export(eye_off_exports, {
  __iconData: () => __iconData25,
  default: () => EyeOff
});
var __iconData25, EyeOff;
var init_eye_off = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/eye-off.mjs"() {
    init_createLucideIcon();
    __iconData25 = {
      name: "eye-off",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
            key: "ct8e1f"
          }
        ],
        ["path", { d: "M14.084 14.158a3 3 0 0 1-4.242-4.242", key: "151rxh" }],
        [
          "path",
          {
            d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
            key: "13bj9a"
          }
        ],
        ["path", { d: "m2 2 20 20", key: "1ooewy" }]
      ]
    };
    __iconData25.node;
    EyeOff = createLucideIcon(__iconData25);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chart-column.mjs
var chart_column_exports = {};
__export(chart_column_exports, {
  __iconData: () => __iconData26,
  default: () => ChartColumn
});
var __iconData26, ChartColumn;
var init_chart_column = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chart-column.mjs"() {
    init_createLucideIcon();
    __iconData26 = {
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
    __iconData26.node;
    ChartColumn = createLucideIcon(__iconData26);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/settings.mjs
var settings_exports = {};
__export(settings_exports, {
  __iconData: () => __iconData27,
  default: () => Settings
});
var __iconData27, Settings;
var init_settings = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/settings.mjs"() {
    init_createLucideIcon();
    __iconData27 = {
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
    __iconData27.node;
    Settings = createLucideIcon(__iconData27);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/database.mjs
var database_exports = {};
__export(database_exports, {
  __iconData: () => __iconData28,
  default: () => Database
});
var __iconData28, Database;
var init_database = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/database.mjs"() {
    init_createLucideIcon();
    __iconData28 = {
      name: "database",
      size: 24,
      node: [
        ["ellipse", { cx: "12", cy: "5", rx: "9", ry: "3", key: "msslwz" }],
        ["path", { d: "M3 5V19A9 3 0 0 0 21 19V5", key: "1wlel7" }],
        ["path", { d: "M3 12A9 3 0 0 0 21 12", key: "mv7ke4" }]
      ]
    };
    __iconData28.node;
    Database = createLucideIcon(__iconData28);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/code-xml.mjs
var code_xml_exports = {};
__export(code_xml_exports, {
  __iconData: () => __iconData29,
  default: () => CodeXml
});
var __iconData29, CodeXml;
var init_code_xml = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/code-xml.mjs"() {
    init_createLucideIcon();
    __iconData29 = {
      name: "code-xml",
      size: 24,
      node: [
        ["path", { d: "m18 16 4-4-4-4", key: "1inbqp" }],
        ["path", { d: "m6 8-4 4 4 4", key: "15zrgr" }],
        ["path", { d: "m14.5 4-5 16", key: "e7oirm" }]
      ],
      aliases: ["code-2"]
    };
    __iconData29.node;
    CodeXml = createLucideIcon(__iconData29);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/globe.mjs
var globe_exports = {};
__export(globe_exports, {
  __iconData: () => __iconData30,
  default: () => Globe
});
var __iconData30, Globe;
var init_globe = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/globe.mjs"() {
    init_createLucideIcon();
    __iconData30 = {
      name: "globe",
      size: 24,
      node: [
        ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
        ["path", { d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20", key: "13o1zl" }],
        ["path", { d: "M2 12h20", key: "9i4pu4" }]
      ]
    };
    __iconData30.node;
    Globe = createLucideIcon(__iconData30);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/copy.mjs
var copy_exports = {};
__export(copy_exports, {
  __iconData: () => __iconData31,
  default: () => Copy
});
var __iconData31, Copy;
var init_copy = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/copy.mjs"() {
    init_createLucideIcon();
    __iconData31 = {
      name: "copy",
      size: 24,
      node: [
        ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
        ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
      ]
    };
    __iconData31.node;
    Copy = createLucideIcon(__iconData31);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/move.mjs
var move_exports = {};
__export(move_exports, {
  __iconData: () => __iconData32,
  default: () => Move
});
var __iconData32, Move;
var init_move = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/move.mjs"() {
    init_createLucideIcon();
    __iconData32 = {
      name: "move",
      size: 24,
      node: [
        ["path", { d: "M12 2v20", key: "t6zp3m" }],
        ["path", { d: "m15 19-3 3-3-3", key: "11eu04" }],
        ["path", { d: "m19 9 3 3-3 3", key: "1mg7y2" }],
        ["path", { d: "M2 12h20", key: "9i4pu4" }],
        ["path", { d: "m5 9-3 3 3 3", key: "j64kie" }],
        ["path", { d: "m9 5 3-3 3 3", key: "l8vdw6" }]
      ]
    };
    __iconData32.node;
    Move = createLucideIcon(__iconData32);
  }
});

// packages/addons/sites/client/ui/icons.cjs
var require_icons2 = __commonJS({
  "packages/addons/sites/client/ui/icons.cjs"(exports2, module2) {
    "use strict";
    var icons = require_icons();
    var set = icons.create("wbs", {
      x: (init_x(), __toCommonJS(x_exports)).default,
      plus: (init_plus(), __toCommonJS(plus_exports)).default,
      check: (init_check(), __toCommonJS(check_exports)).default,
      edit: (init_pencil(), __toCommonJS(pencil_exports)).default,
      trash: (init_trash_2(), __toCommonJS(trash_2_exports)).default,
      folder: (init_folder(), __toCommonJS(folder_exports)).default,
      "folder-open": (init_folder_open(), __toCommonJS(folder_open_exports)).default,
      "folder-plus": (init_folder_plus(), __toCommonJS(folder_plus_exports)).default,
      "folder-tree": (init_folder_tree(), __toCommonJS(folder_tree_exports)).default,
      house: (init_house(), __toCommonJS(house_exports)).default,
      link: (init_link_2(), __toCommonJS(link_2_exports)).default,
      tag: (init_tag(), __toCommonJS(tag_exports)).default,
      star: (init_star(), __toCommonJS(star_exports)).default,
      search: (init_search(), __toCommonJS(search_exports)).default,
      refresh: (init_refresh_cw(), __toCommonJS(refresh_cw_exports)).default,
      "chevron-left": (init_chevron_left(), __toCommonJS(chevron_left_exports)).default,
      "chevron-right": (init_chevron_right(), __toCommonJS(chevron_right_exports)).default,
      "chevron-down": (init_chevron_down(), __toCommonJS(chevron_down_exports)).default,
      "arrow-up": (init_arrow_up(), __toCommonJS(arrow_up_exports)).default,
      "arrow-down": (init_arrow_down(), __toCommonJS(arrow_down_exports)).default,
      "arrow-up-down": (init_arrow_up_down(), __toCommonJS(arrow_up_down_exports)).default,
      key: (init_key_round(), __toCommonJS(key_round_exports)).default,
      lock: (init_lock(), __toCommonJS(lock_exports)).default,
      eye: (init_eye(), __toCommonJS(eye_exports)).default,
      "eye-off": (init_eye_off(), __toCommonJS(eye_off_exports)).default,
      chart: (init_chart_column(), __toCommonJS(chart_column_exports)).default,
      settings: (init_settings(), __toCommonJS(settings_exports)).default,
      database: (init_database(), __toCommonJS(database_exports)).default,
      "code-2": (init_code_xml(), __toCommonJS(code_xml_exports)).default,
      globe: (init_globe(), __toCommonJS(globe_exports)).default,
      copy: (init_copy(), __toCommonJS(copy_exports)).default,
      move: (init_move(), __toCommonJS(move_exports)).default
    }, { classNameAppend: true, tabIcon: true });
    module2.exports = { ICONS: set.ICONS, Icon: set.Icon, label: set.label, tabIcon: set.tabIcon };
  }
});

// packages/addons/sites/client/stats/charts.cjs
var require_charts = __commonJS({
  "packages/addons/sites/client/stats/charts.cjs"(exports2, module2) {
    "use strict";
    var lib = require_stats_charts();
    var G = require_icons2().ICONS;
    var ICONS = {
      "refresh": G["refresh"],
      "globe": G["globe"],
      "link": G["link"],
      "tag": G["tag"],
      "pie": G["pie-chart"],
      "folder": G["folder-tree"],
      "unlink": G["unlink"],
      "layers": G["layers"],
      "plus": G["plus"]
    };
    module2.exports = {
      colors: lib.colors,
      makeCharts: function(prefix) {
        return lib.makeCharts(prefix, { icons: ICONS });
      }
    };
  }
});

// packages/addons/lib/config-client.cjs
var require_config_client = __commonJS({
  "packages/addons/lib/config-client.cjs"(exports2, module2) {
    "use strict";
    var React2 = require("react");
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
      var R = ReactImpl || React2;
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

// packages/addons/sites/client/views/stats.cjs
var require_stats = __commonJS({
  "packages/addons/sites/client/views/stats.cjs"(exports2, module2) {
    var React2 = require("react");
    var h2 = React2.createElement;
    var charts = require_charts();
    var configClient = require_config_client();
    var COPY = {
      zh: {
        range7: "\u8FD1 7 \u5929",
        range30: "\u8FD1 30 \u5929",
        range90: "\u8FD1 90 \u5929",
        range365: "\u8FD1 1 \u5E74",
        rangeAll: "\u5168\u90E8",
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
        sites: "\u7AD9\u70B9\u603B\u6570",
        bindable: "\u53EF\u7ED1\u5B9A",
        tagged: "\u6709\u6807\u7B7E",
        coverage: "\u6807\u7B7E\u8986\u76D6\u7387",
        nodes: "\u76EE\u5F55\u6570",
        noLink: "\u65E0\u94FE\u63A5",
        multiLink: "\u591A\u94FE\u63A5",
        newSites: "\u8303\u56F4\u5185\u65B0\u589E\u7AD9\u70B9",
        current: "\u5F53\u524D",
        inRange: "\u8303\u56F4\u5185",
        ofTotal: "\u5360\u603B\u91CF",
        links: "\u94FE\u63A5\u5065\u5EB7",
        linksNote: "\u6309\u7AD9\u70B9\u94FE\u63A5\u6570\u5206\u6876",
        freshness: "\u66F4\u65B0\u65B0\u9C9C\u5EA6",
        freshnessNote: "\u8DDD\u6700\u8FD1\u4E00\u6B21\u66F4\u65B0",
        nodeDist: "\u76EE\u5F55\u5206\u5E03",
        nodeNote: "\u542B\u5B50\u6811\u7AD9\u70B9\u6570",
        topTags: "\u6807\u7B7E Top",
        topTagsNote: "\u6309\u5173\u8054\u7AD9\u70B9\u6570\u6392\u5E8F",
        trend: "\u65B0\u589E\u7AD9\u70B9 / \u76EE\u5F55\u8D8B\u52BF",
        trendNote: "\u6309\u81EA\u7136\u65E5 / \u5468 / \u6708\u5206\u6876",
        siteSeries: "\u65B0\u589E\u7AD9\u70B9",
        nodeSeries: "\u65B0\u589E\u76EE\u5F55",
        stale: "\u6700\u4E45\u672A\u66F4\u65B0",
        staleNote: "\u6309\u672A\u66F4\u65B0\u5929\u6570\u964D\u5E8F",
        duplicates: "\u91CD\u590D URL",
        duplicatesNote: "\u5F52\u4E00\u5316\u540E\u8BA1\u6570 > 1",
        orphans: "\u65E0\u76EE\u5F55\u7AD9\u70B9",
        orphansNote: "\u7F3A\u5C11\u76EE\u5F55\u6620\u5C04",
        emptyNodes: "\u7A7A\u76EE\u5F55",
        emptyNodesNote: "\u542B\u5B50\u6811 0 \u4E2A\u7AD9\u70B9",
        colName: "\u540D\u79F0",
        colSubtree: "\u5B50\u6811\u7AD9\u70B9",
        colShare: "\u5360\u6BD4",
        colDirect: "\u76F4\u63A5",
        colDepth: "\u5C42\u7EA7",
        colUpdated: "\u6700\u8FD1\u66F4\u65B0",
        colAge: "\u672A\u66F4\u65B0\u5929\u6570",
        colUrl: "URL",
        colSites: "\u7AD9\u70B9",
        noStale: "\u6CA1\u6709\u9648\u65E7\u7AD9\u70B9",
        noDup: "\u6CA1\u6709\u91CD\u590D URL",
        noOrphan: "\u6240\u6709\u7AD9\u70B9\u90FD\u5DF2\u5F52\u6863",
        noEmpty: "\u6CA1\u6709\u7A7A\u76EE\u5F55",
        noData: "\u8FD8\u6CA1\u6709\u7AD9\u70B9\u3002\u5728\u300C\u7AD9\u70B9\u300D\u9875\u6536\u85CF\u540E\uFF0C\u8FD9\u91CC\u4F1A\u81EA\u52A8\u6C47\u603B",
        noTagDomain: "\u6807\u7B7E\u63D2\u4EF6\u672A\u542F\u7528\uFF0C\u6807\u7B7E\u76F8\u5173\u533A\u5757\u5DF2\u9690\u85CF"
      },
      en: {
        range7: "7 days",
        range30: "30 days",
        range90: "90 days",
        range365: "1 year",
        rangeAll: "All",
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
        sites: "Sites",
        bindable: "Bindable",
        tagged: "Tagged",
        coverage: "Tag coverage",
        nodes: "Folders",
        noLink: "No link",
        multiLink: "Multi-link",
        newSites: "New sites",
        current: "Current",
        inRange: "In range",
        ofTotal: "of total",
        links: "Link health",
        linksNote: "Sites by link count",
        freshness: "Freshness",
        freshnessNote: "Since last update",
        nodeDist: "Folder distribution",
        nodeNote: "Sites in subtree",
        topTags: "Top tags",
        topTagsNote: "By linked sites",
        trend: "New sites / folders",
        trendNote: "Bucketed by day / week / month",
        siteSeries: "Sites",
        nodeSeries: "Folders",
        stale: "Stalest sites",
        staleNote: "Oldest update first",
        duplicates: "Duplicate URLs",
        duplicatesNote: "Normalized count > 1",
        orphans: "Sites without folder",
        orphansNote: "Missing folder mapping",
        emptyNodes: "Empty folders",
        emptyNodesNote: "0 sites in subtree",
        colName: "Name",
        colSubtree: "Sites",
        colShare: "Share",
        colDirect: "Direct",
        colDepth: "Depth",
        colUpdated: "Updated",
        colAge: "Days idle",
        colUrl: "URL",
        colSites: "Sites",
        noStale: "No stale sites",
        noDup: "No duplicate URLs",
        noOrphan: "All sites are filed",
        noEmpty: "No empty folders",
        noData: "No sites yet. Save one on the Sites page and the summary appears here.",
        noTagDomain: "Tag plugin is not enabled; tag blocks are hidden."
      }
    };
    var RANGES = ["7d", "30d", "90d", "365d", "all"];
    var CFG_FALLBACK = { "stats.range": "30d", "stats.top": 10, "stats.showKpi": true };
    function SitesStatsView(props) {
      var lang = props.lang === "en" ? "en" : "zh";
      var cfg = configClient.useConfig(props.api, "sites", CFG_FALLBACK);
      if (!cfg.ready) {
        return h2("div", { style: { padding: "48px", textAlign: "center", fontSize: "12.5px", opacity: 0.6 } }, lang === "en" ? "Loading\u2026" : "\u8F7D\u5165\u4E2D\u2026");
      }
      return h2(SitesStatsBody, Object.assign({}, props, { cfg: cfg.values }));
    }
    function SitesStatsBody(props) {
      var lang = props.lang === "en" ? "en" : "zh";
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
      var ch = React2.useMemo(function() {
        return charts.makeCharts("wbs");
      }, []);
      var rangePair = React2.useState(cfgRange);
      var range = rangePair[0], setRange = rangePair[1];
      var dataPair = React2.useState(null);
      var data = dataPair[0], setData = dataPair[1];
      var errPair = React2.useState("");
      var err = errPair[0], setErr = errPair[1];
      var loadPair = React2.useState(true);
      var loading = loadPair[0], setLoading = loadPair[1];
      var req = React2.useRef(0);
      var customPair = React2.useState(null);
      var custom = customPair[0], setCustom = customPair[1];
      var todayDay = React2.useMemo(function() {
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
      var load = React2.useCallback(function(silent) {
        if ((customFrom || customTo) && !customOk) return Promise.resolve();
        var id = ++req.current;
        if (!silent) setLoading(true);
        var args = { top: cfgTop };
        if (customOk) {
          args.from = customFrom;
          args.to = customTo;
        } else {
          args.range = range;
        }
        return Promise.resolve(api.call("sites.statsReport", args)).then(function(r) {
          return r && r.result !== void 0 ? r.result : r;
        }).then(function(d) {
          if (id === req.current) {
            setData(d);
            setErr("");
          }
        }).catch(function(e) {
          if (id === req.current) setErr(String(e && e.message || e || "load failed"));
        }).then(function() {
          if (id === req.current) setLoading(false);
        });
      }, [api, range, customOk, customFrom, customTo]);
      React2.useEffect(function() {
        load(false);
      }, [load]);
      React2.useEffect(function() {
        if (!api || typeof api.subscribe !== "function") return void 0;
        var timer = null;
        var pending = false;
        var off = api.subscribe(function(payload) {
          var ev = payload && payload.event;
          if (ev !== "sites-changed" && ev !== "site-nodes-changed" && ev !== "tags-changed") return;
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
      }, [api, load]);
      var options = RANGES.map(function(key) {
        return { key, label: t["range" + (key === "all" ? "All" : key.replace("d", ""))] };
      });
      var children = [];
      if (!data && loading) children.push(h2(ch.Skeleton, { key: "sk" }));
      if (!data && !loading && err) children.push(h2(ch.Card, { key: "err", span: 12 }, h2(ch.Empty, { text: t.loadFail })));
      if (data && data.totals) {
        var totals = data.totals;
        var rates = data.rates || {};
        var b = data.breakdowns || {};
        var tagMissing = rates.tagCoverage === null || rates.tagCoverage === void 0;
        children.push(h2(
          "div",
          { key: "kpi", className: "wbs-kpis" },
          h2(ch.Kpi, { label: t.sites, icon: "globe", value: totals.sites, hint: t.current, lang }),
          h2(ch.Kpi, { label: t.bindable, icon: "link", value: totals.bindable, hint: ch.pct(rates.bindableRatio) + " " + t.ofTotal, lang }),
          h2(ch.Kpi, { label: t.tagged, icon: "tag", value: tagMissing ? "\u2014" : totals.tagged, hint: tagMissing ? t.noTagDomain : ch.pct(rates.tagCoverage) + " " + t.ofTotal, lang }),
          h2(ch.Kpi, { label: t.coverage, icon: "pie", value: tagMissing ? "\u2014" : ch.pct(rates.tagCoverage), hint: t.current, tone: tagMissing ? "" : "ok", lang }),
          h2(ch.Kpi, { label: t.nodes, icon: "folder", value: totals.nodes, hint: t.current, lang }),
          h2(ch.Kpi, { label: t.noLink, icon: "unlink", value: totals.noLink, hint: ch.pct(rates.linkCoverage) + " " + t.ofTotal, tone: totals.noLink > 0 ? "warn" : "", lang }),
          h2(ch.Kpi, { label: t.multiLink, icon: "layers", value: totals.multiLink, hint: t.current, lang }),
          h2(ch.Kpi, { label: t.newSites, icon: "plus", value: totals.newSites, hint: t.inRange, lang })
        ));
        if (totals.sites === 0 && totals.nodes === 0) {
          children.push(h2(ch.Card, { key: "empty", span: 12 }, h2(ch.Empty, { text: t.noData })));
        } else {
          children.push(h2(
            ch.Card,
            { key: "links", span: 4, title: t.links, note: t.linksNote },
            h2(ch.Donut, {
              data: (b.links || []).map(function(x, i) {
                return { key: x.key, label: x.label, count: x.count, color: ch.colors[i] };
              }),
              total: totals.sites,
              lang,
              centerLabel: t.sites,
              aria: (b.links || []).map(function(x) {
                return x.label + " " + x.count;
              }).join("\uFF0C")
            })
          ));
          children.push(h2(
            ch.Card,
            { key: "fresh", span: 4, title: t.freshness, note: t.freshnessNote },
            h2(ch.Histogram, { data: b.freshness || [], lang, color: ch.colors[2] })
          ));
          children.push(h2(
            ch.Card,
            { key: "nodes", span: 4, title: t.nodeDist, note: t.nodeNote },
            h2(ch.BarList, {
              data: (data.rankings && data.rankings.topNodes || []).map(function(x) {
                return { key: x.id, label: x.name, value: x.subtree, title: x.name };
              }),
              lang,
              color: ch.colors[0]
            })
          ));
          children.push(h2(
            ch.Card,
            { key: "trend", span: 8, title: t.trend, note: t.trendNote },
            h2(ch.Trend, {
              data: data.trend || [],
              lang,
              series: [
                { key: "sites", label: t.siteSeries, color: ch.colors[0] },
                { key: "nodes", label: t.nodeSeries, color: ch.colors[1] }
              ]
            })
          ));
          children.push(h2(
            ch.Card,
            { key: "topTags", span: 4, title: t.topTags, note: t.topTagsNote },
            tagMissing ? h2(ch.Empty, { text: t.noTagDomain }) : h2(ch.BarList, {
              data: (data.rankings && data.rankings.topTags || []).map(function(x) {
                return { key: x.id, label: x.name, value: x.count, title: x.name };
              }),
              lang,
              color: ch.colors[4]
            })
          ));
          children.push(h2(
            ch.Card,
            { key: "stale", span: 6, title: t.stale, note: t.staleNote },
            h2(ch.DataTable, {
              rows: data.lists && data.lists.stale || [],
              lang,
              empty: t.noStale,
              columns: [
                { key: "name", label: t.colName },
                { key: "ageDays", label: t.colAge, num: true },
                { key: "updatedAt", label: t.colUpdated, render: function(r) {
                  return ch.dateText(r.updatedAt);
                } }
              ]
            })
          ));
          children.push(h2(
            ch.Card,
            { key: "dup", span: 6, title: t.duplicates, note: t.duplicatesNote },
            h2(ch.DataTable, {
              rows: data.lists && data.lists.duplicates || [],
              lang,
              empty: t.noDup,
              columns: [
                { key: "url", label: t.colUrl, render: function(r) {
                  return h2("span", { title: r.url }, String(r.url).slice(0, 46) + (String(r.url).length > 46 ? "\u2026" : ""));
                } },
                { key: "sites", label: t.colSites, render: function(r) {
                  return (r.sites || []).map(function(s) {
                    return s.name;
                  }).join("\u3001");
                } }
              ]
            })
          ));
          children.push(h2(
            ch.Card,
            { key: "orphan", span: 6, title: t.orphans, note: t.orphansNote },
            h2(ch.DataTable, {
              rows: data.lists && data.lists.orphanSites || [],
              lang,
              empty: t.noOrphan,
              columns: [{ key: "name", label: t.colName }]
            })
          ));
          children.push(h2(
            ch.Card,
            { key: "emptyNodes", span: 6, title: t.emptyNodes, note: t.emptyNodesNote },
            h2(ch.DataTable, {
              rows: data.lists && data.lists.emptyNodes || [],
              lang,
              empty: t.noEmpty,
              columns: [
                { key: "name", label: t.colName },
                { key: "depth", label: t.colDepth, num: true }
              ]
            })
          ));
        }
        children.push(h2(ch.Warnings, { key: "warn", items: data.warnings || [] }));
      }
      children = children.filter(function(node) {
        var k = node && node.key;
        if (!k || k === "sk" || k === "err" || k === "warn" || k === "empty") return true;
        if (k === "kpi") return cfg["stats.showKpi"] !== false;
        return sectionOn(k);
      });
      return h2(
        "div",
        { className: "wbs-stats" },
        h2(ch.RangeSwitch, {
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
          timeLabel: t.asOf
        }),
        err && data ? h2(ch.ErrorBar, { message: err, onRetry: function() {
          load(false);
        }, retryLabel: t.retry }) : null,
        h2("div", { className: "wbs-sgrid" }, children)
      );
    }
    module2.exports = { SitesStatsView };
  }
});

// packages/addons/sites/client/ui/copy.cjs
var require_copy = __commonJS({
  "packages/addons/sites/client/ui/copy.cjs"(exports2, module2) {
    "use strict";
    module2.exports = {
      zh: {
        title: "\u7AD9\u70B9",
        all: "\u5168\u90E8\u7AD9\u70B9",
        directory: "\u76EE\u5F55",
        addDir: "\u65B0\u5EFA\u76EE\u5F55",
        addChild: "\u65B0\u5EFA\u5B50\u76EE\u5F55",
        rename: "\u91CD\u547D\u540D",
        remove: "\u5220\u9664\u76EE\u5F55",
        search: "\u641C\u7D22\u7AD9\u70B9\u540D\u79F0\u6216\u63CF\u8FF0",
        newSite: "\u65B0\u5EFA\u7AD9\u70B9",
        siteCol: "\u7AD9\u70B9 / \u5E73\u53F0",
        tagCol: "\u6807\u7B7E",
        createTime: "\u521B\u5EFA\u65F6\u95F4",
        updateTime: "\u66F4\u65B0\u65F6\u95F4",
        actions: "\u64CD\u4F5C",
        links: "\u94FE\u63A5",
        dirs: "\u76EE\u5F55",
        edit: "\u7F16\u8F91",
        del: "\u5220\u9664",
        default: "\u9ED8\u8BA4",
        noLink: "\u6682\u65E0\u94FE\u63A5",
        noDesc: "\u6682\u65E0\u63CF\u8FF0",
        empty: "\u8FD8\u6CA1\u6709\u7AD9\u70B9",
        emptyHint: "\u70B9\u51FB\u53F3\u4E0A\u89D2\u201C\u65B0\u5EFA\u7AD9\u70B9\u201D\uFF0C\u6216\u5728\u5F53\u524D\u76EE\u5F55\u4E0B\u521B\u5EFA\u7B2C\u4E00\u6761\u8BB0\u5F55\u3002",
        loading: "\u52A0\u8F7D\u4E2D\u2026",
        prev: "\u4E0A\u4E00\u9875",
        next: "\u4E0B\u4E00\u9875",
        total: "\u5171 {n} \u4E2A",
        deleteTitle: "\u5220\u9664\u7AD9\u70B9",
        deleteText: "\u786E\u5B9A\u5220\u9664\u300C{name}\u300D\u5417\uFF1F\u7AD9\u70B9\u4F1A\u88AB\u8F6F\u5220\u9664\uFF0C\u76EE\u5F55\u4E0E\u6807\u7B7E\u5173\u8054\u4E5F\u4F1A\u6E05\u7406\u3002",
        cancel: "\u53D6\u6D88",
        confirm: "\u786E\u5B9A\u5220\u9664",
        createTitle: "\u65B0\u5EFA\u7AD9\u70B9",
        editTitle: "\u7F16\u8F91\u7AD9\u70B9",
        step1: "\u57FA\u7840\u4FE1\u606F",
        step2: "\u5173\u8054\u76EE\u5F55",
        step3: "\u5173\u8054\u6807\u7B7E",
        siteName: "\u7AD9\u70B9\u540D\u79F0",
        siteNamePh: "\u4F8B\u5982\uFF1AMDN",
        desc: "\u4E00\u53E5\u8BDD\u63CF\u8FF0",
        descPh: "\u8FD9\u4E2A\u7AD9\u70B9\u662F\u505A\u4EC0\u4E48\u7684",
        linkList: "\u94FE\u63A5",
        linkDesc: "\u63CF\u8FF0",
        linkUrl: "\u7F51\u5740",
        addLink: "\u6DFB\u52A0\u94FE\u63A5",
        setDefault: "\u8BBE\u4E3A\u9ED8\u8BA4",
        removeLink: "\u79FB\u9664",
        chooseDirs: "\u9009\u62E9\u76EE\u5F55\uFF08\u81F3\u5C11\u4E00\u4E2A\uFF09",
        chooseTags: "\u9009\u62E9\u6807\u7B7E",
        tagSearch: "\u641C\u7D22\u6807\u7B7E",
        noTags: "\u6CA1\u6709\u5339\u914D\u7684\u6807\u7B7E",
        noDirs: "\u8FD8\u6CA1\u6709\u76EE\u5F55\uFF0C\u8BF7\u5148\u5728\u5DE6\u4FA7\u65B0\u5EFA\u76EE\u5F55",
        back: "\u4E0A\u4E00\u6B65",
        nextStep: "\u4E0B\u4E00\u6B65",
        save: "\u4FDD\u5B58",
        saving: "\u4FDD\u5B58\u4E2D\u2026",
        requiredName: "\u8BF7\u586B\u5199\u7AD9\u70B9\u540D\u79F0",
        requiredDirs: "\u8BF7\u81F3\u5C11\u9009\u62E9\u4E00\u4E2A\u76EE\u5F55",
        tagFilter: "\u6807\u7B7E\u7B5B\u9009",
        tagSearchPlaceholder: "\u641C\u7D22\u6807\u7B7E\u2026",
        tagSelected: "\u5DF2\u9009",
        tagNoMatch: "\u6CA1\u6709\u5339\u914D\u7684\u6807\u7B7E",
        loadingMore: "\u52A0\u8F7D\u4E2D\u2026",
        noMore: "\u6CA1\u6709\u66F4\u591A\u4E86",
        allTags: "\u5168\u90E8\u6807\u7B7E",
        clear: "\u6E05\u9664",
        refresh: "\u5237\u65B0",
        selected: "\u5DF2\u9009 {n} \u9879",
        deleteSelected: "\u5220\u9664\u6240\u9009",
        removeDirTitle: "\u5220\u9664\u76EE\u5F55",
        removeDirText: "\u786E\u5B9A\u5220\u9664\u300C{name}\u300D\u53CA\u5176\u6240\u6709\u5B50\u76EE\u5F55\u5417\uFF1F\u76EE\u5F55\u4E0B\u7684\u7AD9\u70B9\u4E0D\u4F1A\u88AB\u5220\u9664\uFF0C\u53EA\u4F1A\u89E3\u9664\u76EE\u5F55\u5173\u8054\u3002",
        dirName: "\u76EE\u5F55\u540D\u79F0",
        create: "\u521B\u5EFA",
        renameTitle: "\u91CD\u547D\u540D\u76EE\u5F55",
        bulkConfirm: "\u786E\u5B9A\u5220\u9664\u9009\u4E2D\u7684 {n} \u4E2A\u7AD9\u70B9\u5417\uFF1F",
        opFail: "\u64CD\u4F5C\u5931\u8D25\uFF1A{msg}",
        loadFail: "\u52A0\u8F7D\u5931\u8D25\uFF1A{msg}",
        saved: "\u5DF2\u4FDD\u5B58",
        deleted: "\u5DF2\u5220\u9664",
        moved: "\u5DF2\u79FB\u52A8",
        moveMode: "\u79FB\u52A8\u6A21\u5F0F",
        splitTip: "\u62D6\u52A8\u8C03\u6574\u76EE\u5F55\u5BBD\u5EA6",
        collapseTree: "\u6536\u8D77\u76EE\u5F55",
        showTree: "\u5C55\u5F00\u76EE\u5F55",
        moveModeTip: "\u5F00\u542F\u540E\u62D6\u62FD\u76EE\u5F55\uFF1A\u62D6\u5230\u6298\u53E0\u76EE\u5F55\u4E0A\u6210\u4E3A\u5176\u5B50\u76EE\u5F55\uFF0C\u62D6\u5230\u5C55\u5F00\u76EE\u5F55\u4E0A\u6392\u5230\u5176\u540E\uFF1B\u62D6\u5230\u4E0B\u65B9\u7A7A\u767D\u5904\u79FB\u56DE\u6839\u7EA7",
        rootDrop: "\u62D6\u5230\u8FD9\u91CC\u79FB\u56DE\u6839\u7EA7",
        rootDropEmpty: "\u6839\u7EA7\u6CA1\u6709\u53EF\u4F5C\u4E3A\u53C2\u7167\u7684\u76EE\u5F55\uFF0C\u65E0\u6CD5\u79FB\u56DE\u6839\u7EA7",
        groupName: "\u5206\u7EC4",
        groupSecrets: "\u51ED\u636E\u6570",
        close: "\u5173\u95ED",
        sensitiveHint: "\u5BC6\u7801/\u624B\u673A\u53F7/\u8EAB\u4EFD\u8BC1\u5199\u5E93\u524D\u52A0\u5BC6\uFF0C\u4EC5\u5728\u754C\u9762\u89E3\u9501\u4FDD\u9669\u7BB1\u540E\u53EF\u67E5\u770B\u4E0E\u590D\u5236\u3002",
        vaultInvalid: "\u51ED\u636E\u96C6\u5408\u5DF2\u5931\u6548\uFF08\u96C6\u5408\u88AB\u5220\u9664\uFF09\uFF0C\u4FDD\u5B58\u4EFB\u4E00\u654F\u611F\u5B57\u6BB5\u5373\u53EF\u91CD\u5EFA\u3002",
        vaultNotSet: "\u8D26\u53F7\u4FDD\u9669\u7BB1\u5C1A\u672A\u8BBE\u7F6E\u53E3\u4EE4\uFF1A\u8BBE\u7F6E\u53E3\u4EE4\u540E\u624D\u80FD\u586B\u5199\u5BC6\u7801\u3001\u624B\u673A\u53F7\u4E0E\u8EAB\u4EFD\u8BC1\u3002",
        vaultLocked: "\u8D26\u53F7\u4FDD\u9669\u7BB1\u5DF2\u9501\u5B9A\uFF1A\u8F93\u5165\u53E3\u4EE4\u540E\u5373\u53EF\u67E5\u770B\u4E0E\u586B\u5199\u654F\u611F\u5B57\u6BB5\u3002",
        vaultUnlocked: "\u8D26\u53F7\u4FDD\u9669\u7BB1\u5DF2\u89E3\u9501\uFF0C\u7A7A\u95F2 {min} \u5206\u949F\u81EA\u52A8\u9501\u5B9A\u3002",
        vaultSetup: "\u8BBE\u7F6E\u53E3\u4EE4",
        vaultUnlock: "\u89E3\u9501",
        vaultLock: "\u7ACB\u5373\u9501\u5B9A",
        passphrase: "\u8F93\u5165\u53E3\u4EE4\uFF08\u81F3\u5C11 8 \u4F4D\uFF09",
        passphraseAgain: "\u518D\u8F93\u4E00\u6B21\u53E3\u4EE4",
        passTooShort: "\u53E3\u4EE4\u81F3\u5C11 8 \u4F4D",
        passMismatch: "\u4E24\u6B21\u53E3\u4EE4\u4E0D\u4E00\u81F4",
        showPlain: "\u663E\u793A\u660E\u6587",
        hidePlain: "\u9690\u85CF\u660E\u6587"
      },
      en: {
        title: "Sites",
        all: "All sites",
        directory: "Folders",
        addDir: "New folder",
        addChild: "New subfolder",
        rename: "Rename",
        remove: "Delete folder",
        search: "Search site name or description",
        newSite: "New site",
        siteCol: "Site",
        tagCol: "Tags",
        createTime: "Created",
        updateTime: "Updated",
        actions: "Actions",
        links: "Links",
        dirs: "Folders",
        edit: "Edit",
        del: "Delete",
        default: "Default",
        noLink: "No link",
        noDesc: "No description",
        empty: "No sites yet",
        emptyHint: "Use \u201CNew site\u201D in the top right to add the first one.",
        loading: "Loading\u2026",
        prev: "Prev",
        next: "Next",
        total: "{n} sites",
        deleteTitle: "Delete site",
        deleteText: "Delete \u201C{name}\u201D? The site is soft deleted and its folder/tag links are cleaned up.",
        cancel: "Cancel",
        confirm: "Delete",
        createTitle: "New site",
        editTitle: "Edit site",
        step1: "Basics",
        step2: "Folders",
        step3: "Tags",
        siteName: "Site name",
        siteNamePh: "e.g. MDN",
        desc: "Description",
        descPh: "What is this site for?",
        linkList: "Links",
        linkDesc: "Label",
        linkUrl: "URL",
        addLink: "Add link",
        setDefault: "Default",
        removeLink: "Remove",
        chooseDirs: "Choose at least one folder",
        chooseTags: "Choose tags",
        tagSearch: "Search tags",
        noTags: "No matching tags",
        noDirs: "No folders yet. Create one on the left first.",
        back: "Back",
        nextStep: "Next",
        save: "Save",
        saving: "Saving\u2026",
        requiredName: "Site name is required",
        requiredDirs: "Choose at least one folder",
        tagFilter: "Filter by tag",
        tagSearchPlaceholder: "Search tags\u2026",
        tagSelected: "Selected",
        tagNoMatch: "No matching tags",
        loadingMore: "Loading\u2026",
        noMore: "No more",
        allTags: "All tags",
        clear: "Clear",
        refresh: "Refresh",
        selected: "{n} selected",
        deleteSelected: "Delete selected",
        removeDirTitle: "Delete folder",
        removeDirText: "Delete \u201C{name}\u201D and all subfolders? Sites are kept; only folder links are removed.",
        dirName: "Folder name",
        create: "Create",
        renameTitle: "Rename folder",
        bulkConfirm: "Delete {n} selected sites?",
        opFail: "Operation failed: {msg}",
        loadFail: "Load failed: {msg}",
        saved: "Saved",
        deleted: "Deleted",
        moved: "Moved",
        moveMode: "Move mode",
        splitTip: "Drag to resize the folder pane",
        collapseTree: "Collapse folders",
        showTree: "Show folders",
        moveModeTip: "While on, drag a folder onto a collapsed folder to nest it, onto an expanded folder to place it after; drop on the blank area to move it back to root.",
        rootDrop: "Drop here to move back to root",
        rootDropEmpty: "No root folder to anchor on; cannot move back to root",
        groupName: "Group",
        groupSecrets: "Secrets",
        close: "Close",
        sensitiveHint: "Password / phone / ID card are encrypted before writing and can only be read after unlocking the vault.",
        vaultInvalid: "The credential set is gone (deleted); saving any sensitive field rebuilds it.",
        vaultNotSet: "Vault passphrase is not set yet: set one before filling in password, phone or ID card.",
        vaultLocked: "Vault is locked: unlock to view or edit sensitive fields.",
        vaultUnlocked: "Vault unlocked; it locks after {min} idle minutes.",
        vaultSetup: "Set passphrase",
        vaultUnlock: "Unlock",
        vaultLock: "Lock now",
        passphrase: "Passphrase (8+ characters)",
        passphraseAgain: "Repeat passphrase",
        passTooShort: "Passphrase must be at least 8 characters",
        passMismatch: "Passphrases do not match",
        showPlain: "Show plain text",
        hidePlain: "Hide plain text"
      }
    };
  }
});

// packages/addons/sites/client/shared/kit.cjs
var require_kit = __commonJS({
  "packages/addons/sites/client/shared/kit.cjs"(exports2, module2) {
    var React2 = require("react");
    var h2 = React2.createElement;
    var icons = require_icons2();
    var createOverlay2 = require_overlay();
    var staged2 = require_staged_dialog();
    var COPY = require_copy();
    var Icon2 = icons.Icon;
    var tabIcon = icons.tabIcon;
    function text(lang, key, vars) {
      var dict = COPY[lang] || COPY.zh;
      var value = dict[key] !== void 0 ? dict[key] : COPY.zh[key] || key;
      if (vars) {
        Object.keys(vars).forEach(function(k) {
          value = value.split("{" + k + "}").join(String(vars[k]));
        });
      }
      return value;
    }
    function hostHasAddon(id) {
      var host = typeof window !== "undefined" ? window.__WB_HOST__ : null;
      var list = host && host.addons;
      if (!Array.isArray(list)) return true;
      return list.some(function(a) {
        return a && a.id === id && a.enabled !== false;
      });
    }
    function hostNow() {
      return typeof window !== "undefined" ? window.__WB_HOST__ || null : null;
    }
    function Slot(props) {
      var host = hostNow();
      if (!host || typeof host.Slot !== "function") return null;
      return h2(host.Slot, props);
    }
    function errText(e) {
      if (!e) return "\u672A\u77E5\u9519\u8BEF";
      return String(e.message || e);
    }
    function callApi(api, name, args) {
      return api.call(name, args || {}).then(function(r) {
        if (!r || r.ok !== true) throw new Error(r && r.error || "\u8BF7\u6C42\u5931\u8D25");
        return r.result;
      });
    }
    function pathLabel(path) {
      return (path || []).map(function(p) {
        return p.name;
      }).join(" / ");
    }
    function flattenTree(nodes, depth, out) {
      out = out || [];
      (nodes || []).forEach(function(node) {
        out.push({ node, depth: depth || 0 });
        if (node.children && node.children.length) flattenTree(node.children, (depth || 0) + 1, out);
      });
      return out;
    }
    var Modal = createOverlay2({
      tag: "div",
      maskClass: "wbs-mask",
      dialogClass: "wbs-modal",
      dialogClassOf: function(props) {
        return props.small ? " small" : "";
      }
    });
    var SiteFormDialog = staged2.createStagedDialog({
      React: React2,
      tag: "div",
      displayName: "SiteFormDialog",
      maskClass: "wbs-mask",
      dialogClass: "wbs-modal",
      header: function(p) {
        return h2(
          "div",
          { className: "wbs-modal-title" },
          h2(Icon2, { name: p.mode === "edit" ? "edit" : "plus", size: 15 }),
          p.title,
          h2("button", { type: "button", className: "wbs-mini wbs-modal-x", title: p.cancelLabel, disabled: !!p.submitting, onClick: p.onClose }, h2(Icon2, { name: "x", size: 15 }))
        );
      },
      closeOnEscape: function(p) {
        return !p.submitting;
      },
      closeOnMask: function(p) {
        return !p.submitting;
      }
    });
    module2.exports = {
      React: React2,
      h: h2,
      Icon: Icon2,
      tabIcon,
      icons,
      COPY,
      text,
      hostNow,
      Slot,
      hostHasAddon,
      errText,
      callApi,
      pathLabel,
      flattenTree,
      Modal,
      SiteFormDialog
    };
  }
});

// packages/addons/sites/client/views/modals.cjs
var require_modals = __commonJS({
  "packages/addons/sites/client/views/modals.cjs"(exports2, module2) {
    var React2 = require("react");
    var h2 = React2.createElement;
    var useState = React2.useState;
    var useEffect = React2.useEffect;
    var useMemo2 = React2.useMemo;
    var kit = require_kit();
    var Icon2 = kit.Icon;
    var text = kit.text;
    var errText = kit.errText;
    var callApi = kit.callApi;
    var flattenTree = kit.flattenTree;
    var Modal = kit.Modal;
    var SiteFormDialog = kit.SiteFormDialog;
    var TagFilter2 = require_tagfilter();
    function SiteFormModal(props) {
      var api = props.api;
      var lang = props.lang || "zh";
      var mode = props.mode;
      var site = props.site;
      var current = props.current || { id: "0", path: [] };
      var tagOn = !!props.tagOn;
      var [name, setName] = useState(site ? site.siteName : "");
      var [desc, setDesc] = useState(site ? site.description : "");
      var [links, setLinks] = useState(function() {
        if (site && site.siteLinks && site.siteLinks.length) {
          return site.siteLinks.map(function(l) {
            return { description: l.description || "", link: l.link || "" };
          });
        }
        return [{ description: "", link: "" }];
      });
      var [defaultIdx, setDefaultIdx] = useState(function() {
        if (site && site.siteLinks) {
          var idx = site.siteLinks.findIndex(function(l) {
            return l.isDefault;
          });
          if (idx >= 0) return idx;
        }
        return 0;
      });
      var [dirTree, setDirTree] = useState([]);
      var [dirIds, setDirIds] = useState(function() {
        if (site && site.dirs && site.dirs.length) return site.dirs.map(function(d) {
          return d.id;
        });
        return current.id !== "0" ? [current.id] : [];
      });
      var [tags, setTags] = useState(site && site.tags ? site.tags.slice() : []);
      var [tagQuery, setTagQuery] = useState("");
      var [tagResults, setTagResults] = useState([]);
      var [error, setError] = useState("");
      var [saving, setSaving] = useState(false);
      useEffect(function() {
        callApi(api, "siteNodes.tree").then(function(rows) {
          setDirTree(rows || []);
        }).catch(function(e) {
          setError(errText(e));
        });
      }, []);
      useEffect(function() {
        if (!tagOn) {
          setTagResults([]);
          return;
        }
        var alive = true;
        var timer = setTimeout(function() {
          callApi(api, "siteTags.search", { text: tagQuery, pageSize: 50 }).then(function(r) {
            if (alive) setTagResults(r.records || []);
          }).catch(function() {
            if (alive) setTagResults([]);
          });
        }, 220);
        return function() {
          alive = false;
          clearTimeout(timer);
        };
      }, [tagQuery, tagOn]);
      var flatDirs = useMemo2(function() {
        return flattenTree(dirTree, 0);
      }, [dirTree]);
      function toggleDir(id) {
        setDirIds(function(prev) {
          if (prev.indexOf(id) >= 0) return prev.filter(function(x) {
            return x !== id;
          });
          return prev.concat([id]);
        });
      }
      function toggleTag(tag) {
        setTags(function(prev) {
          if (prev.some(function(x) {
            return x.id === tag.id;
          })) {
            return prev.filter(function(x) {
              return x.id !== tag.id;
            });
          }
          return prev.concat([tag]);
        });
      }
      function updateLink(index, key, value) {
        setLinks(function(prev) {
          return prev.map(function(l, i) {
            return i === index ? Object.assign({}, l, { [key]: value }) : l;
          });
        });
      }
      function addLink() {
        setLinks(function(prev) {
          return prev.concat([{ description: "", link: "" }]);
        });
      }
      function removeLink(index) {
        setLinks(function(prev) {
          var next = prev.filter(function(_, i) {
            return i !== index;
          });
          return next.length ? next : [{ description: "", link: "" }];
        });
        if (defaultIdx === index) setDefaultIdx(0);
        else if (defaultIdx > index) setDefaultIdx(defaultIdx - 1);
      }
      function save() {
        if (!String(name).trim()) {
          setError(text(lang, "requiredName"));
          return;
        }
        if (!dirIds.length) {
          setError(text(lang, "requiredDirs"));
          return;
        }
        setSaving(true);
        setError("");
        var siteLinks = links.filter(function(l) {
          return String(l.link || "").trim() || String(l.description || "").trim();
        }).map(function(l, i) {
          return { description: String(l.description || "").trim(), link: String(l.link || "").trim(), isDefault: i === defaultIdx };
        });
        var payload = {
          siteName: String(name).trim(),
          description: String(desc || "").trim(),
          siteLinks,
          dirIds
        };
        if (tagOn) payload.tagIds = tags.map(function(t) {
          return t.id;
        });
        var p;
        if (mode === "edit" && site) {
          p = callApi(api, "sites.update", Object.assign({ id: site.id }, payload));
        } else {
          p = callApi(api, "sites.create", payload);
        }
        p.then(function() {
          setSaving(false);
          props.onSaved();
        }).catch(function(e) {
          setSaving(false);
          setError(errText(e));
        });
      }
      var title = mode === "edit" ? text(lang, "editTitle") : text(lang, "createTitle");
      var steps = [
        {
          key: "basic",
          label: text(lang, "step1"),
          render: function(hh) {
            return hh(
              "div",
              { className: "wbctl-form" },
              hh(
                "div",
                { className: "wbs-field" },
                hh("label", { className: "wbs-label" }, text(lang, "siteName")),
                hh("input", {
                  className: "wbs-input",
                  value: name,
                  placeholder: text(lang, "siteNamePh"),
                  onChange: function(e) {
                    setName(e.target.value);
                  }
                })
              ),
              hh(
                "div",
                { className: "wbs-field" },
                hh("label", { className: "wbs-label" }, text(lang, "desc")),
                hh("textarea", {
                  className: "wbs-textarea",
                  // 与左侧单行输入框放在同一行，行数收成 2 行，避免右列比左列高出半截。
                  rows: 2,
                  value: desc,
                  placeholder: text(lang, "descPh"),
                  onChange: function(e) {
                    setDesc(e.target.value);
                  }
                })
              ),
              hh(
                "div",
                { className: "wbs-field full" },
                hh("label", { className: "wbs-label" }, text(lang, "linkList")),
                links.map(function(l, i) {
                  return hh(
                    "div",
                    { className: "wbs-linkrow", key: i },
                    hh("input", {
                      className: "wbs-input",
                      value: l.description,
                      placeholder: text(lang, "linkDesc"),
                      onChange: function(e) {
                        updateLink(i, "description", e.target.value);
                      }
                    }),
                    hh("input", {
                      className: "wbs-input",
                      value: l.link,
                      placeholder: text(lang, "linkUrl"),
                      onChange: function(e) {
                        updateLink(i, "link", e.target.value);
                      }
                    }),
                    hh(
                      "label",
                      { className: "wbs-radio", title: text(lang, "setDefault") },
                      hh("input", {
                        type: "radio",
                        name: "wbs-default-link",
                        checked: defaultIdx === i,
                        onChange: function() {
                          setDefaultIdx(i);
                        }
                      }),
                      text(lang, "default")
                    ),
                    hh("button", { type: "button", className: "wbs-mini", title: text(lang, "removeLink"), onClick: function() {
                      removeLink(i);
                    } }, hh(Icon2, { name: "x", size: 13 }))
                  );
                }),
                hh("button", { type: "button", className: "wbs-btn sm", onClick: addLink }, hh(Icon2, { name: "plus", size: 13 }), text(lang, "addLink"))
              )
            );
          },
          validate: function() {
            return String(name).trim() ? "" : text(lang, "requiredName");
          }
        },
        {
          key: "dirs",
          label: text(lang, "step2"),
          render: function(hh) {
            return hh(
              "div",
              { className: "wbs-field" },
              hh("div", { className: "wbs-label" }, text(lang, "chooseDirs")),
              !flatDirs.length ? hh("div", { className: "wbs-note" }, text(lang, "noDirs")) : hh(
                "div",
                { className: "wbs-dirlist" },
                flatDirs.map(function(item) {
                  var id = String(item.node.id);
                  return hh(
                    "label",
                    {
                      key: id,
                      className: "wbs-dircheck",
                      style: { paddingLeft: 6 + item.depth * 16 }
                    },
                    hh("input", {
                      type: "checkbox",
                      checked: dirIds.indexOf(id) >= 0,
                      onChange: function() {
                        toggleDir(id);
                      }
                    }),
                    hh("span", null, item.node.name)
                  );
                })
              ),
              hh("div", { className: "wbs-note", style: { marginTop: 8 } }, "\u7AD9\u70B9\u53EF\u540C\u65F6\u6302\u5728\u591A\u4E2A\u76EE\u5F55\u4E0B\uFF1B\u5217\u8868\u53EA\u663E\u793A\u76F4\u63A5\u6302\u5728\u8BE5\u76EE\u5F55\u7684\u7AD9\u70B9\uFF0C\u4E0D\u542B\u5B50\u76EE\u5F55\u3002")
            );
          },
          validate: function() {
            return dirIds.length ? "" : text(lang, "requiredDirs");
          }
        },
        tagOn ? {
          key: "tags",
          label: text(lang, "step3"),
          optional: true,
          render: function(hh) {
            return hh(
              "div",
              { className: "wbs-field" },
              hh("div", { className: "wbs-label" }, text(lang, "chooseTags")),
              tags.length ? hh("div", { className: "wbs-chips" }, tags.map(function(t) {
                return hh(
                  "span",
                  { className: "wbs-chip", key: t.id },
                  t.name,
                  hh("button", { type: "button", onClick: function() {
                    toggleTag(t);
                  }, title: "\u79FB\u9664" }, hh(Icon2, { name: "x", size: 12 }))
                );
              })) : hh("div", { className: "wbs-note" }, "\u6682\u672A\u9009\u62E9\u6807\u7B7E"),
              hh(
                "div",
                { className: "wbs-tagsearch", style: { marginTop: 10 } },
                hh("input", {
                  className: "wbs-input",
                  value: tagQuery,
                  placeholder: text(lang, "tagSearch"),
                  onChange: function(e) {
                    setTagQuery(e.target.value);
                  }
                })
              ),
              hh("div", { className: "wbs-tagresults" }, tagResults.length ? tagResults.map(function(t) {
                var on = tags.some(function(x) {
                  return x.id === t.id;
                });
                return hh(
                  "button",
                  {
                    key: t.id,
                    type: "button",
                    className: "wbs-tagresult" + (on ? " on" : ""),
                    onClick: function() {
                      toggleTag(t);
                    }
                  },
                  hh(Icon2, { name: on ? "check" : "plus", size: 12 }),
                  hh("span", null, t.name)
                );
              }) : hh("div", { className: "wbs-note", style: { padding: 6 } }, text(lang, "noTags"))),
              hh("div", { className: "wbs-note", style: { marginTop: 8 } }, "\u6807\u7B7E\u7531\u6807\u7B7E\u5B50\u63D2\u4EF6\u63D0\u4F9B\uFF0C\u53EF\u591A\u9009\u3002")
            );
          }
        } : null
      ].filter(Boolean);
      return h2(SiteFormDialog, {
        title,
        mode,
        cancelLabel: text(lang, "cancel"),
        steps,
        submitting: saving,
        error,
        onClose: props.onClose,
        onSubmit: save,
        submitText: text(lang, "save"),
        cancelText: text(lang, "cancel"),
        nextText: text(lang, "nextStep"),
        backText: text(lang, "back"),
        stepsLabel: text(lang, "createTitle")
      });
    }
    function DirModal(props) {
      var api = props.api;
      var lang = props.lang || "zh";
      var dlg = props.dlg;
      var [name, setName] = useState(dlg.name || "");
      var [error, setError] = useState("");
      var [saving, setSaving] = useState(false);
      var isDelete = dlg.mode === "delete";
      var title = isDelete ? text(lang, "removeDirTitle") : dlg.mode === "rename" ? text(lang, "renameTitle") : text(lang, "addDir");
      function submit() {
        if (!isDelete && !String(name).trim()) {
          setError(text(lang, "requiredName"));
          return;
        }
        setSaving(true);
        setError("");
        var p;
        if (isDelete) p = callApi(api, "siteNodes.delete", { id: dlg.id });
        else if (dlg.mode === "rename") p = callApi(api, "siteNodes.rename", { id: dlg.id, name: String(name).trim() });
        else p = callApi(api, "siteNodes.create", { parentId: dlg.parentId || "0", name: String(name).trim() });
        p.then(function() {
          setSaving(false);
          props.onDone();
        }).catch(function(e) {
          setSaving(false);
          setError(errText(e));
        });
      }
      return h2(
        Modal,
        { small: true, "aria-label": title, onClose: saving ? null : props.onClose },
        h2(
          "div",
          { className: "wbs-modal-title" },
          h2(Icon2, { name: isDelete ? "trash" : dlg.mode === "rename" ? "edit" : "folder-plus", size: 15 }),
          title,
          h2("button", { type: "button", className: "wbs-mini wbs-modal-x", title: text(lang, "cancel"), onClick: props.onClose }, h2(Icon2, { name: "x", size: 15 }))
        ),
        isDelete ? h2("div", { className: "wbs-modal-sub" }, text(lang, "removeDirText", { name: dlg.name || "" })) : h2(
          "div",
          null,
          h2("label", { className: "wbs-label" }, text(lang, "dirName")),
          h2("input", {
            className: "wbs-input",
            value: name,
            autoFocus: true,
            placeholder: "\u672A\u547D\u540D",
            onChange: function(e) {
              setName(e.target.value);
            },
            onKeyDown: function(e) {
              if (e.key === "Enter") submit();
            }
          })
        ),
        h2(
          "div",
          { className: "wbs-formfoot" },
          h2("div", { className: "wbs-formerr" }, error || ""),
          h2("button", { className: "wbs-btn", disabled: saving, onClick: props.onClose }, text(lang, "cancel")),
          h2(
            "button",
            { className: "wbs-btn primary" + (isDelete ? " danger" : ""), disabled: saving, onClick: submit },
            h2(Icon2, { name: isDelete ? "trash" : dlg.mode === "rename" ? "check" : "plus", size: 13 }),
            saving ? "\u2026" : isDelete ? text(lang, "confirm") : dlg.mode === "rename" ? text(lang, "save") : text(lang, "create")
          )
        )
      );
    }
    function DeleteSiteModal(props) {
      var api = props.api;
      var lang = props.lang || "zh";
      var site = props.site;
      var [saving, setSaving] = useState(false);
      var [error, setError] = useState("");
      function submit() {
        setSaving(true);
        setError("");
        callApi(api, "sites.delete", { id: site.id }).then(function() {
          setSaving(false);
          props.onDone();
        }).catch(function(e) {
          setSaving(false);
          setError(errText(e));
        });
      }
      return h2(
        Modal,
        { small: true, "aria-label": text(lang, "deleteTitle"), onClose: saving ? null : props.onClose },
        h2(
          "div",
          { className: "wbs-modal-title" },
          h2(Icon2, { name: "trash", size: 15 }),
          text(lang, "deleteTitle"),
          h2("button", { type: "button", className: "wbs-mini wbs-modal-x", title: text(lang, "cancel"), onClick: props.onClose }, h2(Icon2, { name: "x", size: 15 }))
        ),
        h2("div", { className: "wbs-modal-sub" }, text(lang, "deleteText", { name: site.siteName })),
        error ? h2("div", { className: "wbs-error" }, error) : null,
        h2(
          "div",
          { className: "wbs-formfoot" },
          h2("div", { className: "wbs-grow" }),
          h2("button", { className: "wbs-btn", disabled: saving, onClick: props.onClose }, text(lang, "cancel")),
          h2("button", { className: "wbs-btn danger", disabled: saving, onClick: submit }, h2(Icon2, { name: "trash", size: 13 }), saving ? "\u2026" : text(lang, "confirm"))
        )
      );
    }
    module2.exports = { SiteFormModal, DirModal, DeleteSiteModal };
  }
});

// packages/addons/lib/dropdown-select.cjs
var require_dropdown_select = __commonJS({
  "packages/addons/lib/dropdown-select.cjs"(exports2, module2) {
    "use strict";
    var React2 = require("react");
    var h2 = React2.createElement;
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
      var idRef = React2.useRef(null);
      if (!idRef.current) idRef.current = "wbdd-" + ++UID;
      var openState = React2.useState(false);
      var open = openState[0];
      var setOpen = openState[1];
      var activeState = React2.useState(-1);
      var active = activeState[0];
      var setActive = activeState[1];
      var rectState = React2.useState(null);
      var rect = rectState[0];
      var setRect = rectState[1];
      var triggerRef = React2.useRef(null);
      var menuRef = React2.useRef(null);
      var typeaheadRef = React2.useRef({ text: "", at: 0 });
      function firstEnabled(from, step) {
        for (var n = 0; n < options.length; n++) {
          var probe = from + step * n;
          if (probe < 0 || probe >= options.length) break;
          if (!options[probe].disabled) return probe;
        }
        for (var m = 0; m < options.length; m++) if (!options[m].disabled) return m;
        return -1;
      }
      var place = React2.useCallback(function() {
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
      React2.useEffect(function() {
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
      return h2(
        "span",
        { className: "wbdd" },
        h2(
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
          h2("span", { className: "wbdd-chev", "aria-hidden": "true" })
        ),
        open ? h2(
          "div",
          {
            ref: menuRef,
            className: "wbdd-menu",
            role: "listbox",
            id: idRef.current + "-list",
            "aria-label": props.ariaLabel || props.label || void 0,
            style: menuStyle
          },
          options.length === 0 ? h2("div", { className: "wbdd-empty" }, props.emptyText || "\u6CA1\u6709\u53EF\u9009\u9879") : options.map(function(option, index) {
            return h2(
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
    function useLongPress(React2, options) {
      var opts = options || {};
      var ref = React2.useRef ? React2.useRef(null) : { current: null };
      var firedRef = React2.useRef ? React2.useRef(false) : { current: false };
      var state = React2.useState(false);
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
      React2.useEffect(function() {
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
    function usePullToRefresh(React2, options) {
      var opts = options || {};
      var startRef = React2.useRef ? React2.useRef(null) : { current: null };
      var pullState = React2.useState(0);
      var pull = pullState[0], setPull = pullState[1];
      var refreshState = React2.useState(false);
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
    function useEdgeSwipeBack(React2, options) {
      var opts = options || {};
      var enabled = opts.enabled !== false;
      var startRef = React2.useRef ? React2.useRef(null) : { current: null };
      var offsetState = React2.useState(0);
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
    function usePanels(React2, store) {
      if (!React2 || typeof store.subscribe !== "function") return { list: store && store.list ? store.list : [], depth: 0 };
      var list = typeof React2.useSyncExternalStore === "function" ? React2.useSyncExternalStore(store.subscribe, function() {
        return store.list;
      }) : (function() {
        var state = React2.useState(store.list);
        React2.useEffect(function() {
          return store.subscribe(function(next) {
            state[1](next);
          });
        }, [store]);
        return state[0];
      })();
      return { list: list || [], depth: (list || []).length };
    }
    function PanelHost(props) {
      var h2 = props.h;
      var React2 = props.React;
      var store = props.store;
      var state = usePanels(React2, store);
      var list = state.list || [];
      var doc = typeof document !== "undefined" ? document : null;
      var lastFocus = React2.useRef ? React2.useRef(null) : { current: null };
      var locked = React2.useRef ? React2.useRef(false) : { current: false };
      var baseRef = React2.useRef ? React2.useRef(null) : { current: null };
      var boxState = React2.useState(null);
      var box = boxState[0], setBox = boxState[1];
      React2.useEffect(function() {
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
      React2.useEffect(function() {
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
      React2.useEffect(function() {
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
      React2.useEffect(function() {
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
      var dragHeights = React2.useRef ? React2.useRef({}) : { current: {} };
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
        return h2("div", { className: "wbpanel", "data-kind": kind, "data-panel-id": panel.id, key: panel.id, style: place || void 0 }, [
          dismissible && panel.mask !== false ? h2("button", { type: "button", className: "wbpanel-mask", key: "mask", "aria-label": panel.maskLabel || "\u5173\u95ED", onClick: function() {
            store.pop(panel.id);
          } }) : h2("div", { className: "wbpanel-mask", key: "mask", "aria-hidden": "true" }),
          h2("section", Object.assign({
            className: "wbpanel-body",
            key: "body",
            // 有遮罩的面板都是模态的：role 必须是 dialog、aria-modal 必须是 true，否则读屏软件
            // 会把焦点跳到被遮住的列表上（§9 的无障碍判据）。
            role: dismissible && panel.mask !== false ? "dialog" : "region",
            "aria-modal": dismissible && panel.mask !== false ? "true" : void 0,
            "aria-label": typeof panel.title === "string" ? panel.title : void 0
          }, swipeBackProps(panel)), [
            kind === "bottom" ? h2("div", { key: "grab", ...grabProps(panel) }) : null,
            panel.title || dismissible ? h2("div", { className: "wbpanel-head", key: "head" }, [
              h2("div", { className: "wbpanel-title", key: "title" }, panel.title || ""),
              panel.headExtra || null,
              dismissible ? h2("button", { type: "button", className: "wbpanel-close", key: "close", "aria-label": "\u5173\u95ED", onClick: function() {
                store.pop(panel.id);
              } }, "\xD7") : null
            ]) : null,
            h2("div", { className: "wbpanel-content", key: "content" }, typeof panel.render === "function" ? panel.render({ close: function() {
              store.pop(panel.id);
            }, store, panel }) : panel.children || null),
            panel.footer ? h2("div", { className: "wbpanel-foot", key: "foot" }, typeof panel.footer === "function" ? panel.footer({ close: function() {
              store.pop(panel.id);
            }, store, panel }) : panel.footer) : null
          ])
        ]);
      }
      return h2("div", { className: "wbpanel-host", style: { display: "contents" } }, [
        h2("div", {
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
      var h2 = Math.round(Number(display.height) || 0);
      return w + "x" + h2 + "|" + (display.pointer || "-") + "|" + (display.hover === true ? "hover" : "nohover") + "|" + (display.platform || "-");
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

// packages/addons/sites/client/views/sites-body.cjs
var require_sites_body = __commonJS({
  "packages/addons/sites/client/views/sites-body.cjs"(exports2, module2) {
    var DS = require_dropdown_select();
    var React2 = require("react");
    var h2 = React2.createElement;
    var useState = React2.useState;
    var useEffect = React2.useEffect;
    var useRef = React2.useRef;
    var useMemo2 = React2.useMemo;
    var TagFilter2 = require_tagfilter();
    var IT2 = require_icon_toggle();
    var SP2 = require_split_panel();
    var PS = require_panel_host();
    var DV = require_display_variants();
    var kit = require_kit();
    var Icon2 = kit.Icon;
    var text = kit.text;
    var hostHasAddon = kit.hostHasAddon;
    var Slot = kit.Slot;
    var errText = kit.errText;
    var callApi = kit.callApi;
    var pathLabel = kit.pathLabel;
    var modals = require_modals();
    var SiteFormModal = modals.SiteFormModal;
    var DirModal = modals.DirModal;
    var DeleteSiteModal = modals.DeleteSiteModal;
    function SitesViewBody(props) {
      var api = props.api;
      var lang = props.lang || "zh";
      var cfg = props.cfg || {};
      var cfgSize = Math.floor(Number(cfg["list.pageSize"]));
      if (!(cfgSize > 0)) cfgSize = 16;
      var cfgSortCol = ["update_time", "create_time", "site_name"].indexOf(cfg["list.sortColumn"]) >= 0 ? cfg["list.sortColumn"] : "update_time";
      var cfgSortOrder = cfg["list.sortOrder"] === "asc" ? "asc" : "desc";
      var cfgConfirm = cfg["ui.confirmDelete"] !== false;
      var cfgToast = Math.floor(Number(cfg["ui.toastDuration"]));
      if (!(cfgToast >= 800)) cfgToast = 2600;
      var [kids, setKids] = useState({});
      var kidsRef = useRef({});
      var [expanded, setExpanded] = useState({});
      var [moveMode, setMoveMode] = useState(false);
      var [rootOver, setRootOver] = useState(false);
      var [treeWidth, setTreeWidth] = useState(236);
      var [treeCollapsed, setTreeCollapsed] = useState(false);
      var [current, setCurrent] = useState({ id: "0", path: [] });
      var [sites, setSites] = useState([]);
      var [total, setTotal] = useState(0);
      var [page, setPage] = useState(1);
      var [pageSize, setPageSize] = useState(cfgSize);
      var [textQuery, setTextQuery] = useState("");
      var [searchInput, setSearchInput] = useState("");
      var [tagFilter, setTagFilter] = useState([]);
      var [tagReload, setTagReload] = useState(0);
      var [tagOn, setTagOn] = useState(false);
      var tagOnRef = useRef(false);
      var [sortCol, setSortCol] = useState(cfgSortCol);
      var [sortOrder, setSortOrder] = useState(cfgSortOrder);
      var [loading, setLoading] = useState(false);
      var [error, setError] = useState("");
      var [tick, setTick] = useState(0);
      var [expandedRow, setExpandedRow] = useState(null);
      var [selected, setSelected] = useState({});
      var [editing, setEditing] = useState(null);
      var [dirDlg, setDirDlg] = useState(null);
      var [deleting, setDeleting] = useState(null);
      var [toast, setToast] = useState(null);
      var dragRef = useRef("");
      var crumbsRef = useRef(null);
      var tagKey = tagFilter.slice().sort().join(",");
      function showToast(msg, kind) {
        setToast({ msg, kind: kind || "" });
      }
      useEffect(function() {
        if (!toast) return;
        var timer = setTimeout(function() {
          setToast(null);
        }, cfgToast);
        return function() {
          clearTimeout(timer);
        };
      }, [toast, cfgToast]);
      useEffect(function() {
        var box = crumbsRef.current;
        if (box) box.scrollLeft = box.scrollWidth;
      }, [current.id, (current.path || []).length]);
      function refreshTree() {
        return callApi(api, "siteNodes.children", { id: 0 }).then(function(root) {
          var map = { "0": root || [] };
          var ids = Object.keys(kidsRef.current).filter(function(id) {
            return id !== "0";
          });
          return Promise.all(ids.map(function(id) {
            return callApi(api, "siteNodes.children", { id }).then(function(rows) {
              map[id] = rows || [];
            }).catch(function() {
            });
          })).then(function() {
            kidsRef.current = map;
            setKids(map);
          });
        }).catch(function(e) {
          showToast(text(lang, "loadFail", { msg: errText(e) }), "err");
        });
      }
      function loadChildren(id) {
        return callApi(api, "siteNodes.children", { id }).then(function(rows) {
          var map = Object.assign({}, kidsRef.current);
          map[id] = rows || [];
          kidsRef.current = map;
          setKids(map);
        });
      }
      useEffect(function() {
        refreshTree();
        callApi(api, "sites.capabilities").then(function(r) {
          var on = !!(r && r.tags) && hostHasAddon("wb-addon-tags");
          tagOnRef.current = on;
          setTagOn(on);
          if (!on) setTagFilter([]);
        }).catch(function() {
          tagOnRef.current = false;
          setTagOn(false);
        });
      }, []);
      useEffect(function() {
        var off = api.subscribe(function(msg) {
          if (!msg) return;
          if (msg.event === "sites-changed") setTick(function(x) {
            return x + 1;
          });
          if (msg.event === "tags-changed") setTagReload(function(x) {
            return x + 1;
          });
          if (msg.event === "site-nodes-changed") {
            setTick(function(x) {
              return x + 1;
            });
            refreshTree();
          }
        });
        return function() {
          if (typeof off === "function") off();
        };
      }, []);
      useEffect(function() {
        var alive = true;
        setLoading(true);
        setError("");
        callApi(api, "sites.list", {
          nodeId: current.id,
          text: textQuery,
          tagIds: tagFilter,
          pageNumber: page,
          pageSize,
          sortColumn: sortCol,
          sortOrder
        }).then(function(r) {
          if (!alive) return;
          setSites(r.records || []);
          setTotal(Number(r.total || 0));
        }).catch(function(e) {
          if (!alive) return;
          setSites([]);
          setTotal(0);
          setError(text(lang, "loadFail", { msg: errText(e) }));
        }).finally(function() {
          if (alive) setLoading(false);
        });
        return function() {
          alive = false;
        };
      }, [current.id, textQuery, tagKey, page, pageSize, sortCol, sortOrder, tick]);
      useEffect(function() {
        if (current.id === "0") return;
        var alive = true;
        callApi(api, "siteNodes.path", { id: current.id }).then(function(rows) {
          if (!alive) return;
          if (!rows || !rows.length) {
            setCurrent({ id: "0", path: [] });
            return;
          }
          setCurrent({ id: current.id, path: rows });
        }).catch(function() {
        });
        return function() {
          alive = false;
        };
      }, [current.id, tick]);
      function selectDir(id) {
        if (id === "0") {
          setCurrent({ id: "0", path: [] });
          setPage(1);
          return;
        }
        callApi(api, "siteNodes.path", { id }).then(function(rows) {
          if (!rows || !rows.length) return;
          setCurrent({ id, path: rows });
          setPage(1);
        }).catch(function(e) {
          showToast(text(lang, "opFail", { msg: errText(e) }), "err");
        });
      }
      function toggleNode(node) {
        var open = !!expanded[node.id];
        if (!open && !Object.prototype.hasOwnProperty.call(kidsRef.current, node.id)) {
          loadChildren(node.id).catch(function(e) {
            showToast(errText(e), "err");
          });
        }
        setExpanded(function(prev) {
          var next = Object.assign({}, prev);
          if (open) delete next[node.id];
          else next[node.id] = true;
          return next;
        });
      }
      function applyMove(sourceId, targetId, moveType) {
        callApi(api, "siteNodes.move", { sourceId, targetId, moveType }).then(function() {
          showToast(text(lang, "moved"));
          refreshTree();
          setTick(function(x) {
            return x + 1;
          });
        }).catch(function(e) {
          showToast(text(lang, "opFail", { msg: errText(e) }), "err");
        });
      }
      function onDropNode(e, target) {
        e.preventDefault();
        e.stopPropagation();
        if (!moveMode) return;
        var sourceId = dragRef.current;
        dragRef.current = "";
        if (!sourceId || sourceId === String(target.id)) return;
        applyMove(sourceId, target.id, expanded[target.id] ? 2 : 0);
      }
      function onDropRoot(e) {
        e.preventDefault();
        e.stopPropagation();
        setRootOver(false);
        if (!moveMode) return;
        var sourceId = dragRef.current;
        dragRef.current = "";
        if (!sourceId) return;
        var roots = (kids["0"] || []).filter(function(n) {
          return String(n.id) !== String(sourceId);
        });
        var last = roots[roots.length - 1];
        if (!last) {
          showToast(text(lang, "rootDropEmpty"), "err");
          return;
        }
        applyMove(sourceId, last.id, 2);
      }
      function renderNode(node, depth) {
        var open = !!expanded[node.id];
        var list = kids[node.id] || [];
        return h2(
          "div",
          { key: node.id },
          h2(
            "div",
            {
              className: "wbs-node" + (current.id === String(node.id) ? " active" : ""),
              style: { paddingLeft: 4 + depth * 14 },
              draggable: moveMode,
              onDragStart: function(e) {
                if (!moveMode) return;
                dragRef.current = String(node.id);
                e.dataTransfer.effectAllowed = "move";
              },
              onDragOver: function(e) {
                e.preventDefault();
              },
              onDrop: function(e) {
                onDropNode(e, node);
              }
            },
            h2("span", { className: "wbs-caret" + (open ? " open" : ""), onClick: function(e) {
              e.stopPropagation();
              toggleNode(node);
            } }, h2(Icon2, { name: "chevron-right", size: 13 })),
            h2("span", { className: "wbs-node-ico" }, h2(Icon2, { name: open ? "folder-open" : "folder", size: 13 })),
            h2("span", { className: "wbs-node-name", onClick: function() {
              selectDir(String(node.id));
            }, title: node.name }, node.name),
            h2(
              "span",
              { className: "wbs-node-actions" },
              h2("button", { className: "wbs-mini", title: text(lang, "addChild"), onClick: function(e) {
                e.stopPropagation();
                setDirDlg({ mode: "create", parentId: String(node.id), name: "" });
              } }, h2(Icon2, { name: "plus", size: 13 })),
              h2("button", { className: "wbs-mini", title: text(lang, "rename"), onClick: function(e) {
                e.stopPropagation();
                setDirDlg({ mode: "rename", id: String(node.id), name: node.name });
              } }, h2(Icon2, { name: "edit", size: 13 })),
              h2("button", { className: "wbs-mini", title: text(lang, "remove"), onClick: function(e) {
                e.stopPropagation();
                setDirDlg({ mode: "delete", id: String(node.id), name: node.name });
              } }, h2(Icon2, { name: "trash", size: 13 }))
            )
          ),
          open ? list.map(function(child) {
            return renderNode(child, depth + 1);
          }) : null
        );
      }
      function openCreate() {
        setEditing({ mode: "create", site: null });
      }
      function openEdit(site) {
        setEditing({ mode: "edit", site });
      }
      function onSaved() {
        setEditing(null);
        showToast(text(lang, "saved"));
        setTick(function(x) {
          return x + 1;
        });
      }
      function onDirDone() {
        var dlg = dirDlg;
        setDirDlg(null);
        setTick(function(x) {
          return x + 1;
        });
        refreshTree();
        if (dlg && dlg.mode === "create") {
          var parentId = String(dlg.parentId || "0");
          setExpanded(function(prev) {
            var next = Object.assign({}, prev);
            next[parentId] = true;
            return next;
          });
          loadChildren(parentId).catch(function() {
          });
        }
        if (dlg && dlg.mode === "delete" && current.path.some(function(p) {
          return String(p.id) === String(dlg.id);
        })) {
          setCurrent({ id: "0", path: [] });
        }
      }
      function onSiteDeleted() {
        setDeleting(null);
        showToast(text(lang, "deleted"));
        setTick(function(x) {
          return x + 1;
        });
        refreshTree();
      }
      function toggleSelected(id) {
        setSelected(function(prev) {
          var next = Object.assign({}, prev);
          if (next[id]) delete next[id];
          else next[id] = true;
          return next;
        });
      }
      var selectedIds = Object.keys(selected).filter(function(id) {
        return selected[id];
      });
      var allSelected = sites.length > 0 && sites.every(function(s) {
        return selected[s.id];
      });
      function toggleAll() {
        if (allSelected) {
          setSelected(function(prev) {
            var next = Object.assign({}, prev);
            sites.forEach(function(s) {
              delete next[s.id];
            });
            return next;
          });
          return;
        }
        setSelected(function(prev) {
          var next = Object.assign({}, prev);
          sites.forEach(function(s) {
            next[s.id] = true;
          });
          return next;
        });
      }
      function removeSite(site) {
        callApi(api, "sites.delete", { id: site.id }).then(function() {
          onSiteDeleted();
        }).catch(function(e) {
          showToast(text(lang, "opFail", { msg: errText(e) }), "err");
        });
      }
      function deleteSelected() {
        if (!selectedIds.length) return;
        if (cfgConfirm && !window.confirm(text(lang, "bulkConfirm", { n: selectedIds.length }))) return;
        var chain = Promise.resolve();
        selectedIds.forEach(function(id) {
          chain = chain.then(function() {
            return callApi(api, "sites.delete", { id });
          });
        });
        chain.then(function() {
          setSelected({});
          setTick(function(x) {
            return x + 1;
          });
          refreshTree();
          showToast(text(lang, "deleted"));
        }).catch(function(e) {
          showToast(text(lang, "opFail", { msg: errText(e) }), "err");
        });
      }
      function sortBy(col) {
        if (sortCol === col) setSortOrder(function(o) {
          return o === "asc" ? "desc" : "asc";
        });
        else {
          setSortCol(col);
          setSortOrder("desc");
        }
        setPage(1);
      }
      function sortIcon(col) {
        var on = sortCol === col;
        var name = !on ? "arrow-up-down" : sortOrder === "asc" ? "arrow-up" : "arrow-down";
        return h2(Icon2, { name, size: 12, className: "wbs-sort-ico" });
      }
      var pages = Math.max(1, Math.ceil(total / pageSize));
      var tagsVisible = tagOn && hostHasAddon("wb-addon-tags");
      var colCount = tagsVisible ? 6 : 5;
      var compact = DV.isCompact(props.display);
      var panels = useRef(null);
      if (!panels.current) panels.current = PS.createStore();
      function openTree() {
        panels.current.push({
          id: "sites-tree",
          kind: "bottom",
          title: text(lang, "directory"),
          render: function() {
            return h2("div", { className: "wbs-tree-sheet" }, treePane);
          }
        });
      }
      function actionsOf(s) {
        return h2(
          "div",
          { className: "wbs-actions" },
          h2("button", { className: "wbs-btn sm", title: text(lang, "links") + " \xB7 " + String(s.siteLinks ? s.siteLinks.length : 0), "aria-label": text(lang, "links"), onClick: function() {
            setExpandedRow(expandedRow && expandedRow.id === s.id && expandedRow.type === "links" ? null : { id: s.id, type: "links" });
          } }, h2(Icon2, { name: "link", size: 12 })),
          h2("button", { className: "wbs-btn sm", title: text(lang, "dirs") + " \xB7 " + String(s.dirs ? s.dirs.length : 0), "aria-label": text(lang, "dirs"), onClick: function() {
            setExpandedRow(expandedRow && expandedRow.id === s.id && expandedRow.type === "dirs" ? null : { id: s.id, type: "dirs" });
          } }, h2(Icon2, { name: "folder", size: 12 })),
          h2(Slot, {
            slot: "item.actions",
            item: { kind: "site", id: s.id, title: s.siteName },
            lang,
            ownerId: "wb-addon-sites"
          }),
          h2("button", { className: "wbs-btn sm icononly", title: text(lang, "edit"), onClick: function() {
            openEdit(s);
          } }, h2(Icon2, { name: "edit", size: 13 })),
          h2("button", { className: "wbs-btn sm danger icononly", title: text(lang, "del"), onClick: function() {
            if (cfgConfirm) setDeleting(s);
            else removeSite(s);
          } }, h2(Icon2, { name: "trash", size: 13 }))
        );
      }
      function renderExpanded(s) {
        return expandedRow.type === "links" ? s.siteLinks && s.siteLinks.length ? h2(
          "table",
          { className: "wbs-subtable" },
          h2("thead", null, h2("tr", null, h2("th", null, "\u63CF\u8FF0"), h2("th", null, "\u7F51\u5740"))),
          h2("tbody", null, s.siteLinks.map(function(l, i) {
            return h2(
              "tr",
              { key: i },
              h2("td", null, l.isDefault ? h2("span", { className: "wbs-def", title: text(lang, "default") }, h2(Icon2, { name: "star", size: 11 })) : null, l.description || "\u2014"),
              h2("td", null, l.link ? h2("a", { href: l.link, target: "_blank", rel: "noreferrer noopener" }, l.link) : "\u2014")
            );
          }))
        ) : h2("div", { className: "wbs-muted" }, text(lang, "noLink")) : s.dirs && s.dirs.length ? h2("div", { className: "wbs-dirpath" }, s.dirs.map(function(d) {
          return h2("div", { key: d.id }, h2(Icon2, { name: "folder", size: 12 }), (d.path || []).map(function(p) {
            return p.name;
          }).join(" / "));
        })) : h2("div", { className: "wbs-muted" }, "\u672A\u5173\u8054\u76EE\u5F55");
      }
      var treePane = h2(
        "aside",
        { className: "wbs-tree" },
        h2(
          "div",
          { className: "wbs-tree-top" },
          h2("span", { className: "wbs-tree-title" }, h2(Icon2, { name: "folder-tree", size: 13 }), text(lang, "directory")),
          h2("span", { className: "wbs-grow" }),
          h2(IT2.IconToggle, {
            h: h2,
            on: moveMode,
            icon: h2(Icon2, { name: "move", size: 14 }),
            label: text(lang, "moveMode"),
            title: text(lang, "moveModeTip"),
            onClick: function(next) {
              setMoveMode(next);
              dragRef.current = "";
            }
          }),
          h2("button", { className: "wbs-mini", title: text(lang, "addDir"), onClick: function() {
            setDirDlg({ mode: "create", parentId: "0", name: "" });
          } }, h2(Icon2, { name: "folder-plus", size: 13 })),
          h2("button", { className: "wbs-mini", title: text(lang, "refresh"), onClick: refreshTree }, h2(Icon2, { name: "refresh", size: 13 })),
          h2("button", { className: "wbs-mini", title: text(lang, "collapseTree"), onClick: function() {
            setTreeCollapsed(true);
          } }, h2(Icon2, { name: "chevron-left", size: 13 }))
        ),
        h2(
          "div",
          { className: "wbs-tree-scroll" },
          (kids["0"] || []).map(function(node) {
            return renderNode(node, 1);
          }),
          moveMode ? h2("div", {
            className: "wbs-rootdrop" + (rootOver ? " over" : ""),
            onDragOver: function(e) {
              e.preventDefault();
              setRootOver(true);
            },
            onDragLeave: function() {
              setRootOver(false);
            },
            onDrop: onDropRoot
          }, text(lang, "rootDrop")) : null
        )
      );
      var mainPane = h2(
        "section",
        { className: "wbs-main" },
        h2(
          "div",
          { className: "wbs-topbar" },
          h2(
            "div",
            {
              className: "wbs-crumbs",
              ref: crumbsRef,
              onWheel: function(e) {
                var box = e.currentTarget;
                if (box.scrollWidth > box.clientWidth) {
                  box.scrollLeft += e.deltaY;
                  e.stopPropagation();
                }
              }
            },
            h2("button", {
              className: "wbs-crumb home" + (current.id === "0" ? " cur" : ""),
              title: text(lang, "all"),
              "aria-label": text(lang, "all"),
              onClick: function() {
                selectDir("0");
              }
            }, h2(Icon2, { name: "house", size: 13 })),
            (current.path || []).map(function(p, i) {
              var last = i === current.path.length - 1;
              return h2(
                React2.Fragment,
                { key: String(p.id) },
                h2("span", { className: "wbs-sep", "aria-hidden": "true" }, h2(Icon2, { name: "chevron-right", size: 11 })),
                h2("button", {
                  className: "wbs-crumb" + (last ? " cur" : ""),
                  title: p.name,
                  onClick: function() {
                    setCurrent({ id: String(p.id), path: current.path.slice(0, i + 1) });
                    setPage(1);
                  }
                }, h2(Icon2, { name: last ? "folder-open" : "folder", size: 12 }), h2("span", null, p.name))
              );
            })
          ),
          h2(
            "div",
            { className: "wbs-topactions" },
            compact ? h2("button", { className: "wbs-btn sm", title: text(lang, "directory"), onClick: openTree }, h2(Icon2, { name: "folder", size: 13 }), text(lang, "directory")) : null,
            !compact && treeCollapsed ? h2("button", { className: "wbs-btn sm", title: text(lang, "showTree"), onClick: function() {
              setTreeCollapsed(false);
            } }, h2(Icon2, { name: "chevron-right", size: 13 }), text(lang, "directory")) : null,
            h2(
              "div",
              { className: "wbs-search" },
              h2("input", {
                value: searchInput,
                placeholder: text(lang, "search"),
                onChange: function(e) {
                  setSearchInput(e.target.value);
                },
                onKeyDown: function(e) {
                  if (e.key === "Enter") {
                    setTextQuery(searchInput.trim());
                    setPage(1);
                  }
                }
              }),
              h2("button", { title: "\u641C\u7D22", onClick: function() {
                setTextQuery(searchInput.trim());
                setPage(1);
              } }, h2(Icon2, { name: "search", size: 14 })),
              searchInput ? h2("button", { title: "\u6E05\u7A7A", onClick: function() {
                setSearchInput("");
                setTextQuery("");
                setPage(1);
              } }, h2(Icon2, { name: "x", size: 14 })) : null
            ),
            h2(TagFilter2, {
              api,
              text: function(k) {
                return text(lang, k);
              },
              Icon: Icon2,
              visible: tagsVisible,
              ids: tagFilter,
              reloadKey: tagReload,
              onChange: function(next) {
                setTagFilter(next);
                setPage(1);
              }
            }),
            h2("div", { className: "wbs-grow" }),
            selectedIds.length ? h2("button", { className: "wbs-btn danger", onClick: deleteSelected }, h2(Icon2, { name: "trash", size: 13 }), text(lang, "deleteSelected") + " (" + selectedIds.length + ")") : null,
            h2("button", { className: "wbs-btn primary", onClick: openCreate }, h2(Icon2, { name: "plus", size: 14 }), text(lang, "newSite"))
          )
        ),
        error ? h2("div", { className: "wbs-error" }, error) : null,
        compact ? h2(
          "div",
          { className: "wbs-cards" },
          loading ? h2("div", { className: "wbs-loading" }, text(lang, "loading")) : null,
          !loading && !sites.length ? h2(
            "div",
            { className: "wbs-empty" },
            h2("span", { className: "wbs-empty-ico" }, h2(Icon2, { name: "folder-open", size: 24 })),
            h2("b", null, text(lang, "empty")),
            h2("span", null, text(lang, "emptyHint"))
          ) : null,
          !loading ? sites.map(function(s) {
            var open = expandedRow && expandedRow.id === s.id;
            return h2(
              "div",
              { className: "wbs-card", key: s.id, "data-expanded": open ? "1" : "0" },
              h2(
                "div",
                { className: "wbs-card-head" },
                h2("input", { type: "checkbox", checked: !!selected[s.id], onChange: function() {
                  toggleSelected(s.id);
                }, "aria-label": "\u9009\u62E9" }),
                s.defaultLink ? h2("a", { className: "wbs-site-name", href: s.defaultLink, target: "_blank", rel: "noreferrer noopener", title: s.defaultLink }, s.siteName) : h2("div", { className: "wbs-site-name", title: s.siteName }, s.siteName)
              ),
              s.description ? h2("div", { className: "wbs-site-desc" }, s.description) : null,
              s.tags && s.tags.length ? h2(
                "div",
                { className: "wbs-tagstrip" },
                s.tags.map(function(t) {
                  return h2("span", { className: "wbs-chip", key: t.id, title: t.name }, t.name);
                })
              ) : null,
              h2(
                "div",
                { className: "wbs-card-meta" },
                h2("span", null, s.updateTime || s.createTime || "\u2014"),
                s.siteLinks && s.siteLinks.length ? h2("span", null, s.siteLinks.length + " \u4E2A\u94FE\u63A5") : null,
                s.dirs && s.dirs.length ? h2("span", null, s.dirs.length + " \u4E2A\u76EE\u5F55") : null
              ),
              h2("div", { className: "wbs-card-actions" }, actionsOf(s)),
              open ? h2("div", { className: "wbs-card-detail" }, renderExpanded(s)) : null
            );
          }) : null
        ) : h2(
          "div",
          { className: "wbs-tablewrap" },
          h2(
            "table",
            { className: "wbs-table" },
            h2(
              "colgroup",
              null,
              h2("col", { style: { width: 34 } }),
              h2("col", null),
              tagsVisible ? h2("col", { style: { width: 200 } }) : null,
              h2("col", { style: { width: 96 } }),
              h2("col", { style: { width: 96 } }),
              h2("col", { style: { width: 252 } })
            ),
            h2(
              "thead",
              null,
              h2(
                "tr",
                null,
                h2("th", null, h2("input", { type: "checkbox", checked: allSelected, onChange: toggleAll, "aria-label": "\u5168\u9009" })),
                h2("th", null, text(lang, "siteCol")),
                tagsVisible ? h2("th", { className: "wbs-c-tags" }, text(lang, "tagCol")) : null,
                h2("th", { className: "wbs-th-sort wbs-c-create" + (sortCol === "create_time" ? " on" : ""), onClick: function() {
                  sortBy("create_time");
                } }, h2("span", { className: "wbs-th-label" }, text(lang, "createTime"), sortIcon("create_time"))),
                h2("th", { className: "wbs-th-sort wbs-c-update" + (sortCol === "update_time" ? " on" : ""), onClick: function() {
                  sortBy("update_time");
                } }, h2("span", { className: "wbs-th-label" }, text(lang, "updateTime"), sortIcon("update_time"))),
                h2("th", null, text(lang, "actions"))
              )
            ),
            h2(
              "tbody",
              null,
              loading ? h2("tr", null, h2("td", { colSpan: colCount }, h2("div", { className: "wbs-loading" }, text(lang, "loading")))) : null,
              !loading && !sites.length ? h2("tr", null, h2(
                "td",
                { colSpan: colCount },
                h2(
                  "div",
                  { className: "wbs-empty" },
                  h2("span", { className: "wbs-empty-ico" }, h2(Icon2, { name: "folder-open", size: 24 })),
                  h2("b", null, text(lang, "empty")),
                  h2("span", null, text(lang, "emptyHint"))
                )
              )) : null,
              !loading ? sites.map(function(s) {
                var row = h2(
                  "tr",
                  { key: s.id },
                  h2("td", null, h2("input", { type: "checkbox", checked: !!selected[s.id], onChange: function() {
                    toggleSelected(s.id);
                  }, "aria-label": "\u9009\u62E9" })),
                  h2(
                    "td",
                    null,
                    s.defaultLink ? h2("a", { className: "wbs-site-name", href: s.defaultLink, target: "_blank", rel: "noreferrer noopener", title: s.defaultLink }, s.siteName) : h2("div", { className: "wbs-site-name", title: s.siteName }, s.siteName),
                    s.description ? h2("div", { className: "wbs-site-desc", title: s.description }, s.description) : null,
                    null
                  ),
                  tagsVisible ? h2("td", { className: "wbs-c-tags" }, s.tags && s.tags.length ? h2("div", {
                    className: "wbs-tagstrip",
                    onWheel: function(e) {
                      if (e.currentTarget.scrollWidth > e.currentTarget.clientWidth) {
                        e.currentTarget.scrollLeft += e.deltaY;
                        e.stopPropagation();
                      }
                    }
                  }, s.tags.map(function(t) {
                    return h2("span", { className: "wbs-chip", key: t.id, title: t.name }, t.name);
                  })) : h2("span", { className: "wbs-muted" }, "\u2014")) : null,
                  h2("td", { className: "wbs-muted wbs-c-create" }, s.createTime || "\u2014"),
                  h2("td", { className: "wbs-muted wbs-c-update" }, s.updateTime || "\u2014"),
                  h2(
                    "td",
                    null,
                    actionsOf(s)
                  )
                );
                if (!expandedRow || expandedRow.id !== s.id) return row;
                return h2(
                  React2.Fragment,
                  { key: s.id + ":detail" },
                  row,
                  h2("tr", { className: "wbs-expand" }, h2("td", { colSpan: colCount }, renderExpanded(s)))
                );
              }) : null
            )
          )
        ),
        h2(
          "div",
          { className: "wbs-pager" },
          h2("span", null, "\u5171 " + total + " \u6761"),
          h2("button", { className: "wbs-btn sm icononly", title: text(lang, "prev"), "aria-label": text(lang, "prev"), disabled: page <= 1, onClick: function() {
            setPage(Math.max(1, page - 1));
          } }, h2(Icon2, { name: "chevron-left", size: 14 })),
          h2("span", { className: "wbs-pager-pos" }, page + " / " + pages),
          h2("button", { className: "wbs-btn sm icononly", title: text(lang, "next"), "aria-label": text(lang, "next"), disabled: page >= pages, onClick: function() {
            setPage(Math.min(pages, page + 1));
          } }, h2(Icon2, { name: "chevron-right", size: 14 })),
          h2(DS.Select, {
            value: pageSize,
            onChange: function(e) {
              setPageSize(Number(e.target.value));
              setPage(1);
            }
          }, [16, 30, 50].map(function(n) {
            return h2("option", { key: n, value: n }, n + " / \u9875");
          }))
        )
      );
      var bodyNode = compact ? h2(PS.PanelHost, { h: h2, React: React2, store: panels.current }, mainPane) : h2(
        "div",
        { className: "wbs-body" },
        h2(SP2.SplitPanel, {
          h: h2,
          width: treeWidth,
          minWidth: 200,
          maxWidth: 520,
          collapsed: treeCollapsed,
          onWidth: setTreeWidth,
          label: text(lang, "splitTip"),
          left: treePane,
          right: mainPane
        })
      );
      return h2(
        "div",
        { className: "wbs-root wb-fill" + (compact ? " wbs-compact" : ""), "data-wb-layout": compact ? "compact" : "wide" },
        bodyNode,
        editing ? h2(SiteFormModal, {
          api,
          lang,
          mode: editing.mode,
          site: editing.site,
          current,
          tagOn: tagsVisible,
          onClose: function() {
            setEditing(null);
          },
          onSaved
        }) : null,
        dirDlg ? h2(DirModal, {
          api,
          lang,
          dlg: dirDlg,
          onClose: function() {
            setDirDlg(null);
          },
          onDone: onDirDone
        }) : null,
        deleting ? h2(DeleteSiteModal, {
          api,
          lang,
          site: deleting,
          onClose: function() {
            setDeleting(null);
          },
          onDone: onSiteDeleted
        }) : null,
        toast ? h2("div", { className: "wbs-toast" + (toast.kind === "err" ? " err" : "") }, toast.msg) : null
      );
    }
    module2.exports = { SitesViewBody };
  }
});

// packages/addons/lib/inject-styles.cjs
var require_inject_styles = __commonJS({
  "packages/addons/lib/inject-styles.cjs"(exports2, module2) {
    "use strict";
    function toCss(value) {
      var v = typeof value === "function" ? value() : value;
      if (Array.isArray(v)) return v.filter(Boolean).join("\n");
      if (v === null || v === void 0) return "";
      return String(v);
    }
    module2.exports = function injectStyles(options) {
      var opts = options || {};
      var css = toCss(opts.css);
      if (typeof document === "undefined" || !document.head) return "";
      var id = opts.id;
      var old = id ? document.getElementById(id) : null;
      if (old) {
        if (old.textContent !== css) old.textContent = css;
        return css;
      }
      var style = document.createElement("style");
      if (id) style.id = id;
      if (opts.addon) style.setAttribute("data-wb-addon", opts.addon);
      style.textContent = css;
      document.head.appendChild(style);
      return css;
    };
    module2.exports.toCss = toCss;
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

// packages/addons/lib/client-base-styles.cjs
var require_client_base_styles = __commonJS({
  "packages/addons/lib/client-base-styles.cjs"(exports2, module2) {
    "use strict";
    var DENSITY = require_density_tokens();
    var SECRET_FIELD = [
      ".wb-secret-field{position:relative;display:flex;align-items:center;min-width:0}",
      ".wb-secret-field input{flex:1 1 auto;min-width:0;padding-right:34px}",
      // 多行（textarea）：眼睛仍然贴右侧居中，右侧留出 34px 让每一行都不压到按钮；高度可纵向拖。
      ".wb-secret-field textarea{flex:1 1 auto;min-width:0;padding-right:34px;resize:vertical;min-height:76px;line-height:1.5;white-space:pre-wrap}",
      ".wb-eye{position:absolute;right:4px;display:inline-flex;align-items:center;justify-content:center;background:transparent;border:0;border-radius:6px;padding:4px;color:var(--wb-muted);cursor:pointer}",
      ".wb-eye:hover:not(:disabled){color:var(--wb-accent);background:color-mix(in srgb, var(--wb-accent) 12%, transparent)}",
      ".wb-eye:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wb-eye:disabled{opacity:.45;cursor:not-allowed}"
    ];
    module2.exports = function baseStyles(prefix) {
      var p = String(prefix || "wb");
      var s = "." + p;
      return [DENSITY].concat(SECRET_FIELD, STATE_STYLES(p), [
        // 视图根容器：填满 wb-view-host 的剩余高度，自己可以有滚动能力（页面里没有内部滚动槽时它就是唯一滚动层）。
        // 不再写 height:100%：父级是 flex 列时 flex:1 才能正确解析，写死 100% 在 auto 高度父级里会被忽略。
        s + "-wrap{display:flex;flex-direction:column;gap:12px;padding:16px;overflow:auto;flex:1;min-height:0;box-sizing:border-box}",
        s + "-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}",
        s + "-title{font-size:16px;font-weight:650;margin:0}",
        s + "-sub{font-size:12px;color:var(--wb-muted);margin:2px 0 0}",
        s + "-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}",
        s + "-card{border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-surface);padding:12px}",
        s + "-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}",
        s + "-kpi{font-size:22px;font-weight:700;line-height:1.2}" + s + "-kpi-label{font-size:12px;color:var(--wb-muted)}",
        s + "-table{width:100%;border-collapse:collapse;font-size:12px}" + s + "-table th," + s + "-table td{padding:7px 8px;border-bottom:1px solid var(--wb-border);text-align:left;vertical-align:top}",
        s + "-table th{font-weight:600;color:var(--wb-muted);white-space:nowrap}",
        // 按钮尺寸只引用语义 token：具体多大由密度层决定，插件不再各写一遍 padding。
        s + "-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid var(--wb-border);background:var(--wb-surface);color:inherit;border-radius:7px;min-height:var(--wb-btn-toolbar,26px);padding:0 var(--wb-ctl-px-sm,10px);font-size:var(--wb-ctl-font-md,12px);line-height:1.1;cursor:pointer}",
        s + "-btn:hover:not(:disabled){border-color:var(--wb-accent)}" + s + "-btn:disabled{opacity:.5;cursor:default}",
        s + "-btn.primary{background:var(--wb-accent);border-color:var(--wb-accent);color:var(--dsw-alias-label-primary-inverted)}",
        s + "-btn.danger{color:var(--wb-danger);border-color:color-mix(in oklab,var(--wb-danger) 35%,transparent)}",
        s + "-field{display:flex;flex-direction:column;gap:4px;font-size:12px}" + s + "-label{font-weight:600}",
        s + "-field input," + s + "-field select," + s + "-field textarea{border:1px solid var(--wb-border);border-radius:7px;min-height:var(--wb-field-h,26px);padding:0 8px;font:inherit;background:var(--wb-surface);color:inherit;min-width:0}",
        s + "-hint{color:var(--wb-muted);font-size:11px}" + s + "-notice{padding:8px 10px;border-radius:8px;font-size:12px;background:color-mix(in oklab,var(--wb-accent) 9%,transparent);color:var(--dsw-alias-label-primary,inherit)}",
        s + "-notice.error{background:color-mix(in oklab,var(--wb-danger) 10%,transparent);color:var(--wb-danger)}" + s + "-notice.ok{background:color-mix(in oklab,var(--wb-ok) 10%,transparent);color:var(--wb-ok)}",
        s + "-empty{padding:18px;text-align:center;color:var(--wb-muted);font-size:12px;border:1px dashed var(--wb-border);border-radius:8px}",
        s + "-pill{display:inline-block;padding:1px 7px;border-radius:999px;font-size:11px;background:color-mix(in oklab,currentColor 7%,transparent);color:inherit}",
        s + "-pill.ok{background:color-mix(in oklab,var(--wb-ok) 12%,transparent);color:var(--wb-ok)}" + s + "-pill.error{background:color-mix(in oklab,var(--wb-danger) 12%,transparent);color:var(--wb-danger)}" + s + "-pill.warn{background:color-mix(in oklab,var(--wb-warn) 14%,transparent);color:var(--wb-warn)}",
        s + "-json{margin:0;padding:8px;background:color-mix(in oklab,currentColor 4%,transparent);border-radius:8px;font-size:11px;max-height:240px;overflow:auto}",
        s + "-muted{color:var(--wb-muted)}" + s + "-link{color:var(--wb-accent);cursor:pointer;text-decoration:none}",
        s + "-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}",
        // 窄屏：页面容器不再自带左右内边距（宿主的 .wb-immersive-main 已经给过），
        // 卡片与栅格收紧，把宽度尽量留给内容——窄屏下两侧留白比桌面更影响可读性。
        // 窄档不加整段媒体查询：宿主编译出的 data-wb-lt* 属性就是「可用宽度 < N」的布尔事实，
        // 这样阈值只出现在宿主一处，插件与共享层都只表达「窄到什么程度」。
        ":where([data-wb-lt760]) " + s + "-wrap{padding:0 0 8px;gap:10px}:where([data-wb-lt760]) " + s + "-card{padding:12px;border-radius:10px}:where([data-wb-lt760]) " + s + "-grid{grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}:where([data-wb-lt760]) " + s + "-form{grid-template-columns:minmax(0,1fr)}:where([data-wb-lt760]) " + s + "-title{font-size:15px}:where([data-wb-lt760]) " + s + "-btn." + s + "-icon-text ." + s + "-btn-label{display:none}:where([data-wb-lt760]) " + s + "-btn." + s + "-icon-text{padding-left:8px;padding-right:8px}:where([data-wb-lt760]) " + s + "-table-wrap{overflow-x:auto;max-width:100%}:where([data-wb-lt760]) " + s + "-table{width:max-content;min-width:100%}button .wb-icon-label:not(.wb-icon-label-fallback) .wb-icon-label-text{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}button .wb-icon-label.wb-icon-label-short .wb-icon-label-text{position:static;width:auto;height:auto;margin:0;overflow:visible;clip-path:none;white-space:normal}:where([data-wb-lt420]) " + s + "-wrap{padding:0 0 6px}:where([data-wb-lt420]) " + s + "-card{padding:10px}:where([data-wb-lt420]) " + s + "-grid{grid-template-columns:repeat(auto-fit,minmax(120px,1fr))}"
      ]);
    };
    module2.exports.secretFieldStyles = SECRET_FIELD;
    function STATE_STYLES(p) {
      var s = "." + p;
      return [
        s + "-table tbody tr{transition:background .14s ease}",
        s + "-table tbody tr:hover{background:color-mix(in oklab,var(--wb-accent) 6%,transparent)}",
        s + "-list-row:hover," + s + "-row-item:hover{background:color-mix(in oklab,var(--wb-accent) 7%,transparent)}",
        s + "-list-row:focus-visible," + s + "-row-item:focus-visible," + s + "-item:focus-visible," + s + "-btn:focus-visible," + s + "-icon-btn:focus-visible," + s + "-tab:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
        s + "-input:focus-visible," + s + "-select:focus-visible," + s + "-textarea:focus-visible," + s + "-field input:focus-visible," + s + "-field select:focus-visible," + s + "-field textarea:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px;box-shadow:0 0 0 3px color-mix(in oklab,var(--wb-accent) 18%,transparent)}"
      ];
    }
  }
});

// packages/addons/sites/client/ui/styles.cjs
var require_styles = __commonJS({
  "packages/addons/sites/client/ui/styles.cjs"(exports2, module2) {
    "use strict";
    module2.exports = [
      ".wbs-root{--wbs-line:var(--dsw-alias-border-l2, color-mix(in srgb, var(--dsw-alias-label-primary) 13%, transparent));--wbs-soft:var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--dsw-alias-label-primary) 4.5%, transparent));--wbs-accent:var(--dsw-alias-brand-primary);--wbs-muted:var(--dsw-alias-label-secondary, color-mix(in srgb, var(--dsw-alias-label-primary) 58%, transparent));display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;color:var(--dsw-alias-label-primary);font-size:13px}",
      ".wbs-body{display:flex;align-items:stretch;flex:1 1 auto;min-height:0;min-width:0}",
      ".wbs-grow{flex:1;min-width:0}",
      ".wbs-btn{appearance:none;border:1px solid var(--wbs-line);background:transparent;color:inherit;border-radius:8px;padding:6px 10px;font-size:12px;cursor:pointer;line-height:1.35;white-space:nowrap;font-family:inherit;display:inline-flex;align-items:center;justify-content:center;gap:5px;transition:background .12s ease,border-color .12s ease,color .12s ease}",
      ".wbs-btn:hover{background:var(--wbs-soft)}",
      ".wbs-btn.on{border-color:color-mix(in srgb,var(--wbs-accent) 45%,transparent);color:var(--wbs-accent);background:color-mix(in srgb,var(--wbs-accent) 8%,transparent)}",
      ".wbs-btn.icononly{padding:4px;gap:0}",
      ".wbs-btn:focus-visible,.wbs-mini:focus-visible,.wbs-caret:focus-visible,.wbs-crumb:focus-visible,.wbs-search input:focus-visible,.wbs-th-sort:focus-visible{outline:2px solid color-mix(in srgb,var(--wbs-accent) 55%,transparent);outline-offset:1px}",
      ".wbs-btn.primary{background:var(--wbs-accent);color:var(--dsw-alias-label-primary-inverted);border-color:transparent}",
      ".wbs-btn.primary:hover{filter:brightness(1.06)}",
      ".wbs-btn.danger{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 34%,transparent)}",
      ".wbs-btn.danger:hover{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,transparent)}",
      ".wbs-btn.sm{padding:3px 7px;font-size:11px;border-radius:6px}",
      ".wbs-btn:disabled{opacity:.5;cursor:not-allowed}",
      ".wbs-tree{width:100%;height:100%;min-height:0;box-sizing:border-box;border:1px solid var(--wbs-line);border-radius:12px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 62%,transparent);padding:8px;display:flex;flex-direction:column;min-height:0;overflow:hidden}",
      ".wbs-tree-scroll{flex:1;min-height:0;overflow:auto;margin:0 -2px;padding:0 2px}",
      ".wbs-tree-top{display:flex;align-items:center;gap:6px;padding:2px 4px 6px}",
      ".wbs-tree-title{display:flex;align-items:center;gap:5px;font-size:12px;font-weight:600;color:var(--wbs-muted);flex:none;white-space:nowrap}",
      ".wbs-tree-title .wbs-svg{opacity:.75}",
      ".wbs-node{display:flex;align-items:center;gap:3px;padding:4px 5px;border-radius:7px;cursor:pointer;min-height:27px;box-sizing:border-box;transition:background .12s ease}",
      ".wbs-node:hover{background:var(--wbs-soft)}",
      ".wbs-rootdrop{margin-top:8px;padding:9px 8px;border:1px dashed var(--wbs-line);border-radius:8px;color:var(--wbs-muted);font-size:12px;text-align:center;transition:border-color .12s ease,color .12s ease,background .12s ease}",
      ".wbs-rootdrop.over{border-color:var(--wbs-accent);color:var(--wbs-accent);background:color-mix(in srgb,var(--wbs-accent) 8%,transparent)}",
      ".wbs-node[draggable=true]{cursor:grab}",
      ".wbs-node[draggable=true]:active{cursor:grabbing}",
      ".wbs-node.active{background:color-mix(in srgb,var(--wbs-accent) 13%,transparent);color:var(--wbs-accent);font-weight:600}",
      ".wbs-caret{width:17px;height:17px;flex:none;display:inline-flex;align-items:center;justify-content:center;border-radius:4px;color:var(--wbs-muted);cursor:pointer;opacity:.8}",
      ".wbs-caret:hover{background:var(--wbs-soft);color:inherit;opacity:1}",
      ".wbs-caret.plain{cursor:default;opacity:.7}",
      ".wbs-caret.plain:hover{background:transparent}",
      ".wbs-caret .wbs-svg{transition:transform .13s ease}",
      ".wbs-caret.open .wbs-svg{transform:rotate(90deg)}",
      ".wbs-node-ico{display:inline-flex;align-items:center;flex:none;color:var(--wbs-muted);margin-right:1px}",
      ".wbs-node.active .wbs-node-ico{color:inherit}",
      ".wbs-node-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbs-node-actions{display:none;align-items:center;gap:1px;flex:none}",
      ".wbs-node:hover .wbs-node-actions{display:flex}",
      ".wbs-mini{appearance:none;border:0;background:transparent;color:var(--wbs-muted);border-radius:5px;cursor:pointer;font-size:12px;line-height:1;padding:3px 4px;font-family:inherit;display:inline-flex;align-items:center;justify-content:center;gap:4px;transition:background .12s ease,color .12s ease}",
      ".wbs-mini:hover{background:var(--wbs-line);color:inherit}",
      ".wbs-svg{display:block;flex:none}",
      ".wbs-main{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;gap:8px}",
      ".wbs-topbar{display:flex;align-items:center;gap:10px;flex-wrap:nowrap;min-height:34px;flex:none}",
      ".wbs-topactions{display:flex;align-items:center;gap:8px;flex-wrap:nowrap;margin-left:auto;flex:none}",
      ".wbs-crumbs{display:inline-flex;align-items:center;gap:2px;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-ms-overflow-style:none;font-size:12px;min-height:24px;flex:0 1 auto;min-width:0;max-width:100%}",
      ".wbs-crumbs::-webkit-scrollbar{width:0;height:0;display:none}",
      ".wbs-crumb{appearance:none;border:0;background:transparent;color:var(--wbs-muted);padding:3px 5px;border-radius:6px;cursor:pointer;font-family:inherit;font-size:12px;display:inline-flex;align-items:center;gap:4px;max-width:220px;white-space:nowrap;flex:none}",
      ".wbs-crumb span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbs-crumb:hover{background:color-mix(in srgb,var(--wbs-accent) 10%,transparent);color:var(--dsw-alias-label-primary)}",
      ".wbs-crumb.cur{color:var(--wbs-accent);font-weight:600;background:transparent}",
      ".wbs-crumb.home{padding:2px 5px}",
      ".wbs-sep{display:inline-flex;align-items:center;color:var(--wbs-muted);opacity:.45}",
      ".wbs-search{display:flex;align-items:center;gap:6px;border:1px solid var(--wbs-line);border-radius:8px;padding:0 8px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 58%,transparent);width:230px;min-width:0;flex:none}",
      ".wbs-search input{border:0;outline:0;background:transparent;color:inherit;font:inherit;padding:7px 0;flex:1;min-width:0}",
      ".wbs-search button{border:0;background:transparent;color:var(--wbs-muted);cursor:pointer;font-size:12px;padding:3px}",
      ".wbs-tagfilter{position:relative}",
      ".wbs-tagmenu{position:absolute;z-index:30;top:calc(100% + 6px);left:0;width:230px;max-height:300px;overflow:auto;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--wbs-line);border-radius:10px;box-shadow:0 12px 30px rgba(0,0,0,.14);padding:8px}",
      ".wbs-tagmenu-head{display:flex;align-items:center;gap:6px;font-size:11px;color:var(--wbs-muted);padding:2px 4px 7px}",
      ".wbs-tagopt{display:flex;align-items:center;gap:7px;padding:6px;border-radius:6px;cursor:pointer;font-size:12px}",
      ".wbs-tagopt:hover{background:var(--wbs-soft)}",
      ".wbs-tablewrap{flex:1;min-height:0;min-width:0;border:1px solid var(--wbs-line);border-radius:12px;overflow:auto;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 55%,transparent)}",
      ".wbs-table{width:100%;border-collapse:collapse;table-layout:fixed}",
      ".wbs-table th{position:sticky;top:0;z-index:2;font-size:11px;font-weight:600;color:var(--wbs-muted);text-align:left;padding:8px 9px;border-bottom:1px solid var(--wbs-line);white-space:nowrap;background:var(--dsw-alias-bg-layer-1)}",
      ".wbs-table td{padding:7px 9px;border-bottom:1px solid color-mix(in srgb,var(--wbs-line) 68%,transparent);vertical-align:top}",
      ".wbs-table tr:last-child td{border-bottom:0}",
      ".wbs-table tbody tr:hover td{background:color-mix(in srgb,var(--wbs-accent) 3.5%,transparent)}",
      ".wbs-th-sort{cursor:pointer;user-select:none}",
      ".wbs-th-sort:hover{color:inherit}",
      ".wbs-th-label{display:inline-flex;align-items:center;gap:3px}",
      ".wbs-sort-ico{opacity:.3}",
      ".wbs-th-sort:hover .wbs-sort-ico{opacity:.6}",
      ".wbs-th-sort.on{color:var(--wbs-accent)}",
      ".wbs-th-sort.on .wbs-sort-ico{opacity:1}",
      ".wbs-site-name{font-weight:600;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbs-site-name{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;color:inherit;text-decoration:none}",
      "a.wbs-site-name:hover{color:var(--wbs-accent);text-decoration:underline}",
      ".wbs-site-desc{font-size:11px;line-height:1.4;color:var(--wbs-muted);margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbs-site-link{display:inline-flex;align-items:center;gap:4px;margin-top:4px;font-size:11.5px;color:var(--wbs-accent);text-decoration:none;max-width:100%;overflow:hidden;white-space:nowrap;vertical-align:top}",
      ".wbs-site-link .wbs-svg{opacity:.75}",
      ".wbs-site-link span{overflow:hidden;text-overflow:ellipsis}",
      ".wbs-site-link:hover{text-decoration:underline}",
      ".wbs-muted{color:var(--wbs-muted)}",
      ".wbs-vaultbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 10px;border-radius:9px;margin:10px 0;border:1px solid var(--wbs-line);background:color-mix(in oklab,#5b7fd6 7%,transparent)}",
      ".wbs-vaultbar.locked{background:color-mix(in oklab,#e0a33a 9%,transparent);border-color:color-mix(in oklab,#e0a33a 30%,var(--wbs-line))}",
      ".wbs-vaultbar.unlocked{background:color-mix(in oklab,#3aa66a 8%,transparent);border-color:color-mix(in oklab,#3aa66a 26%,var(--wbs-line))}",
      ".wbs-vault-hint{font-size:11.5px;color:var(--wbs-muted);flex:1 1 220px;line-height:1.6}",
      ".wbs-vault-form{display:flex;gap:6px;align-items:center;flex:0 1 320px}",
      ".wbs-vault-form .wbs-input{font-size:12px;padding:5px 8px}",
      ".wbs-accrow{border:1px solid var(--wbs-line);border-radius:10px;padding:8px 10px;margin-bottom:8px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 40%,transparent)}",
      ".wbs-accrow-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
      ".wbs-accrow-head b{font-size:13px}",
      ".wbs-acc-login{font-size:12px;color:var(--wbs-muted)}",
      ".wbs-accrow-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:4px 12px;margin:6px 0 4px}",
      ".wbs-accrow-fields > div{display:flex;align-items:center;gap:5px;font-size:11.5px;min-width:0}",
      ".wbs-accrow-fields i{font-style:normal;color:var(--wbs-muted);flex:0 0 auto}",
      ".wbs-accrow-fields span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbs-acc-remark{grid-column:1/-1}",
      ".wbs-accrow-ext{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:4px}",
      ".wbs-acc-extsel{width:auto;flex:1 1 200px;font-size:11.5px;padding:4px 6px}",
      ".wbs-accdraft{border:1px solid var(--wbs-line);border-radius:10px;padding:10px 12px;margin-top:8px}",
      ".wbs-accdraft-title{font-size:12.5px;font-weight:600}",
      ".wbs-acc-empty{padding:18px;text-align:center;font-size:12px;color:var(--wbs-muted)}",
      ".wbs-mini{border:0;background:transparent;color:var(--wbs-muted);cursor:pointer;padding:1px 3px;border-radius:4px;display:inline-flex;align-items:center}",
      ".wbs-mini:hover{background:color-mix(in srgb,var(--wbs-accent) 12%,transparent);color:var(--wbs-accent)}",
      ".wbs-chip{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--wbs-line);border-radius:999px;padding:1px 7px;font-size:11px;line-height:1.5;margin:0;background:color-mix(in srgb,var(--wbs-accent) 6%,transparent);max-width:100%;white-space:nowrap}",
      ".wbs-c-tags{max-width:0;overflow:hidden}",
      ".wbs-tagstrip{display:flex;gap:4px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-ms-overflow-style:none;white-space:nowrap}",
      ".wbs-tagstrip::-webkit-scrollbar{width:0;height:0;display:none}",
      ".wbs-chip button{border:0;background:transparent;color:inherit;cursor:pointer;padding:0;display:inline-flex;align-items:center;opacity:.6}",
      ".wbs-chip button:hover{opacity:1}",
      ".wbs-actions{display:flex;gap:3px;flex-wrap:wrap;align-items:center}",
      ".wbs-expand td{background:color-mix(in srgb,var(--dsw-alias-bg-layer-2) 52%,transparent);padding:10px 12px}",
      ".wbs-subtable{width:100%;border-collapse:collapse;font-size:12px}",
      ".wbs-subtable th{font-size:10px;color:var(--wbs-muted);text-align:left;padding:3px 6px;border-bottom:1px solid var(--wbs-line)}",
      ".wbs-subtable td{padding:5px 6px;border-bottom:1px solid color-mix(in srgb,var(--wbs-line) 45%,transparent);word-break:break-all}",
      ".wbs-dirpath{line-height:1.7}",
      ".wbs-dirpath>div{display:flex;align-items:center;gap:5px}",
      ".wbs-dirpath .wbs-svg{color:var(--wbs-muted);flex:none}",
      ".wbs-def{display:inline-flex;align-items:center;vertical-align:-2px;margin-right:4px;color:var(--wbs-accent)}",
      ".wbs-empty{text-align:center;padding:52px 12px;color:var(--wbs-muted)}",
      ".wbs-empty-ico{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:12px;margin-bottom:10px;background:var(--wbs-soft);opacity:.75}",
      ".wbs-empty b{display:block;color:inherit;font-size:14px;margin-bottom:6px}",
      ".wbs-pager{flex:none;display:flex;align-items:center;gap:8px;justify-content:flex-end;padding:8px 2px 2px;margin-top:2px;border-top:1px solid var(--wbs-line);font-size:12px;color:var(--wbs-muted);flex-wrap:wrap}",
      ".wbs-pager-pos{min-width:52px;text-align:center;font-variant-numeric:tabular-nums}",
      ".wbs-pager select{border:1px solid var(--wbs-line);border-radius:6px;background:transparent;color:inherit;font:inherit;padding:4px 6px}",
      ".wbs-loading{padding:24px;text-align:center;color:var(--wbs-muted);font-size:12px}",
      ".wbs-error{padding:10px 12px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 30%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 6%,transparent);border-radius:8px;color:var(--dsw-alias-state-error-primary);font-size:12px}",
      ".wbs-toast{position:fixed;left:50%;bottom:38px;transform:translateX(-50%);z-index:1200;background:var(--dsw-alias-toast-bg);color:var(--dsw-alias-toast-label);border-radius:8px;padding:8px 14px;font-size:12px;box-shadow:0 8px 24px rgba(0,0,0,.22);max-width:80vw}",
      ".wbs-toast.err{background:var(--dsw-alias-state-error-primary)}",
      ".wbs-mask{position:fixed;inset:0;z-index:900;background:rgba(24,28,26,.34);display:flex;align-items:center;justify-content:center;padding:22px}",
      // 分步表单的字段容器：两列排布，窄屏回落单列（宽度与步骤条来自 lib/staged-dialog.cjs）。
      ".wbs-field{display:flex;flex-direction:column;gap:5px;min-width:0}",
      ".wbs-field.full{grid-column:1 / -1}",
      ".wbs-field .wbs-label{margin:0}",
      ".wbs-modal{width:min(700px,96vw);max-height:88vh;overflow:auto;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--wbs-line);border-radius:14px;box-shadow:0 24px 70px rgba(0,0,0,.24);padding:18px}",
      ".wbs-modal.small{width:min(430px,94vw)}",
      // 分步弹窗与共享外壳（lib/staged-dialog.cjs）挂在同一个 div 上：宽度、滚动与内边距
      // 只在这里定一套，站点皮肤只负责底色、描边、圆角与投影，两侧不再各写一份尺寸。
      ".wbs-modal.wbctl-dialog{width:min(880px,calc(100vw - 32px));max-height:min(92vh,760px);overflow:hidden;display:flex;flex-direction:column;padding:20px 20px 16px}",
      ".wbs-modal.wbctl-dialog .wbctl-dialog-body{padding:0}",
      // 步骤条：三张等宽卡片在 880px 里显得又空又重，改成左对齐的紧凑步骤点 + 连接线，
      // 起始位置仍与字段、底栏共用同一条左边界。
      ".wbs-modal.wbctl-dialog .wbctl-steps{margin:12px 0 0}",
      ".wbs-modal.wbctl-dialog .wbctl-step-list{align-items:center;gap:0;margin:0 0 18px}",
      ".wbs-modal.wbctl-dialog .wbctl-step-item{flex:0 0 auto}",
      ".wbs-modal.wbctl-dialog .wbctl-step-item+.wbctl-step-item::before{content:'';align-self:center;flex:none;width:26px;height:1px;margin:0 9px;background:var(--wbs-line)}",
      ".wbs-modal.wbctl-dialog .wbctl-step{padding:0;border:0;border-radius:0;background:transparent;gap:7px;color:var(--wbs-muted)}",
      ".wbs-modal.wbctl-dialog .wbctl-step[data-state=current]{background:transparent;color:inherit;font-weight:600}",
      ".wbs-modal.wbctl-dialog .wbctl-step-hint{display:none}",
      ".wbs-modal.wbctl-dialog .wbctl-step-index{width:22px;height:22px;border:1px solid var(--wbs-line);background:transparent;font-size:11px;color:var(--wbs-muted)}",
      ".wbs-modal.wbctl-dialog .wbctl-step[data-state=current] .wbctl-step-index{border-color:transparent;background:var(--wbs-accent);color:var(--dsw-alias-label-primary-inverted)}",
      ".wbs-modal.wbctl-dialog .wbctl-step[data-state=done] .wbctl-step-index{border-color:transparent;background:color-mix(in srgb,var(--wbs-ok,var(--wbs-accent)) 16%,transparent);color:var(--wbs-accent)}",
      ".wbs-modal.wbctl-dialog .wbctl-dialog-foot{margin-top:14px;padding-top:12px}",
      ".wbs-modal-title{display:flex;align-items:center;gap:8px;font-size:16px;font-weight:650;line-height:1.4;margin-bottom:4px}",
      ".wbs-modal-title .wbs-svg{color:var(--wbs-accent);opacity:.85;flex:none;display:block}",
      ".wbs-modal-x{margin-left:auto;flex:none;width:26px;height:26px;padding:0;border-radius:7px;align-items:center;justify-content:center}",
      ".wbs-modal-x:hover{background:var(--wbs-soft);color:inherit}",
      ".wbs-modal-sub{font-size:12px;color:var(--wbs-muted);margin-bottom:14px;line-height:1.6}",
      ".wbs-steps{display:flex;gap:6px;margin:2px 0 16px;flex-wrap:wrap}",
      ".wbs-step{font-size:11px;color:var(--wbs-muted);padding:4px 8px;border-radius:999px;border:1px solid transparent}",
      ".wbs-step.on{color:var(--wbs-accent);border-color:color-mix(in srgb,var(--wbs-accent) 30%,transparent);background:color-mix(in srgb,var(--wbs-accent) 8%,transparent);font-weight:600}",
      ".wbs-label{font-size:12px;font-weight:600;margin:12px 0 5px;display:block}",
      ".wbs-input,.wbs-textarea,.wbs-select{width:100%;box-sizing:border-box;border:1px solid var(--wbs-line);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 55%,transparent);color:inherit;font:inherit;font-size:13px;padding:8px 9px;outline:0}",
      ".wbs-input:focus,.wbs-textarea:focus-visible{border-color:var(--wbs-accent)}",
      ".wbs-textarea{min-height:70px;resize:vertical;line-height:1.6}",
      // 链接行沿用上方字段网格的 14px 列间距，描述:网址 维持 1:1.5，右端两个控件不再挤压输入框。
      ".wbs-linkrow{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.5fr) auto auto;gap:10px 14px;align-items:center;margin-bottom:10px}",
      ".wbs-linkrow .wbs-input{font-size:12px;padding:6px 8px}",
      ".wbs-radio{display:flex;align-items:center;gap:4px;font-size:11px;white-space:nowrap;color:var(--wbs-muted);cursor:pointer}",
      ".wbs-dirlist{border:1px solid var(--wbs-line);border-radius:9px;max-height:300px;overflow:auto;padding:5px}",
      ".wbs-dircheck{display:flex;align-items:center;gap:6px;padding:5px 6px;border-radius:6px;cursor:pointer;font-size:12px}",
      ".wbs-dircheck:hover{background:var(--wbs-soft)}",
      ".wbs-dircheck input{margin:0}",
      ".wbs-tagsearch{display:flex;gap:6px;align-items:center}",
      ".wbs-tagresults{border:1px solid var(--wbs-line);border-radius:9px;max-height:190px;overflow:auto;margin-top:7px;padding:4px}",
      ".wbs-tagresult{width:100%;display:flex;align-items:center;gap:7px;text-align:left;border:0;background:transparent;color:inherit;padding:6px;border-radius:6px;cursor:pointer;font:inherit;font-size:12px}",
      ".wbs-tagresult:hover{background:var(--wbs-soft)}",
      ".wbs-tagresult.on{background:color-mix(in srgb,var(--wbs-accent) 10%,transparent);color:var(--wbs-accent)}",
      ".wbs-chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:7px;min-height:10px}",
      ".wbs-formfoot{display:flex;align-items:center;gap:8px;margin-top:18px;padding-top:14px;border-top:1px solid var(--wbs-line)}",
      ".wbs-formerr{color:var(--dsw-alias-state-error-primary);font-size:12px;flex:1;min-width:0}",
      ".wbs-note{font-size:11px;color:var(--wbs-muted);line-height:1.6}",
      /* 窄档：目录收进面板栈，表格换卡片，一屏只放一件事。 */
      ".wbs-compact{display:flex;flex-direction:column;height:100%;min-height:0}",
      ".wbs-compact .wbs-main{height:100%;min-height:0}",
      ".wbs-cards{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:10px;padding:12px}",
      ".wbs-card{border:1px solid var(--wbs-line);border-radius:12px;background:var(--wbs-card);padding:12px;display:flex;flex-direction:column;gap:8px}",
      ".wbs-card-head{display:flex;align-items:center;gap:8px;min-width:0}",
      ".wbs-card-head .wbs-site-name{min-width:0;overflow-wrap:anywhere}",
      ".wbs-card-meta{display:flex;flex-wrap:wrap;gap:8px;font-size:11px;color:var(--wbs-muted)}",
      ".wbs-card-actions{display:flex;gap:6px;flex-wrap:wrap}",
      ".wbs-card-actions .wbs-btn{min-height:var(--wb-btn-toolbar,32px);padding:0 10px}",
      ".wbs-card-detail{border-top:1px solid var(--wbs-line);padding-top:8px;overflow-x:auto}",
      ".wbs-tree-sheet .wbs-tree{width:auto;height:auto;max-height:none;border:0;background:transparent}",
      /* 窄屏：站点表只留勾选、站点、操作三列，标签与创建/更新时间下放到展开行。 */
      ":where([data-wb-lt600]) .wbs-table{min-width:0;table-layout:auto}:where([data-wb-lt600]) .wbs-table colgroup{display:none}:where([data-wb-lt600]) .wbs-c-tags, :where([data-wb-lt600]) .wbs-c-create, :where([data-wb-lt600]) .wbs-c-update{display:none}:where([data-wb-lt600]) .wbs-table th, :where([data-wb-lt600]) .wbs-table td{padding-left:8px;padding-right:8px}:where([data-wb-lt600]) .wbs-site-desc{white-space:normal;overflow-wrap:anywhere}:where([data-wb-lt600]) .wbs-actions{flex-wrap:wrap;gap:4px}",
      ":where([data-wb-lt860]) .wbs-body{height:auto;min-height:0}:where([data-wb-lt860]) .wbsplit{flex-direction:column}:where([data-wb-lt860]) .wbsplit-handle{display:none}:where([data-wb-lt860]) .wbs-tree{width:100%;height:auto;max-height:220px}:where([data-wb-lt860]) .wbs-main{min-width:0;width:100%}:where([data-wb-lt860]) .wbs-root{min-height:0}",
      ":where([data-wb-lt600]) .wbs-linkrow{grid-template-columns:1fr 1fr}:where([data-wb-lt600]) .wbs-modal{padding:14px}"
    ].concat(require_stepper().styles, require_staged_dialog().styles).concat(require_filter_checklist_styles()).concat(require_client_base_styles().secretFieldStyles).concat([require_date_picker_styles()("wbs")]).concat(require_icon_toggle().styles).concat(require_split_panel().styles).concat(require_panel_host().styles).join("\n");
  }
});

// packages/addons/sites/client/client.src.cjs
var React = require("react");
var h = React.createElement;
var TagFilter = require_tagfilter();
var IT = require_icon_toggle();
var SP = require_split_panel();
var createOverlay = require_overlay();
var staged = require_staged_dialog();
(function() {
  var host = window.__WB_HOST__;
  if (!host) {
    console.error("[wb-addon-sites] \u7F3A\u5C11 window.__WB_HOST__\uFF0C\u65E0\u6CD5\u6CE8\u518C\u7AD9\u70B9\u89C6\u56FE");
    module.exports = { name: "dsh-workbench-sites", inject: [], apply: function() {
    } };
    return;
  }
  var React2 = require("react");
  var h2 = React2.createElement;
  var statsView = require_stats();
  var configClient = require_config_client();
  var kit = require_kit();
  var icons = kit.icons, Icon2 = kit.Icon, tabIcon = kit.tabIcon;
  var modals = require_modals();
  var SiteFormModal = modals.SiteFormModal, DirModal = modals.DirModal, DeleteSiteModal = modals.DeleteSiteModal;
  var SitesViewBody = require_sites_body().SitesViewBody;
  var injectStyles = require_inject_styles();
  var cssText = require_styles();
  var CFG_FALLBACK = {
    "list.pageSize": 16,
    "list.sortColumn": "update_time",
    "list.sortOrder": "desc",
    "ui.confirmDelete": true,
    "ui.toastDuration": 2600,
    "stats.range": "30d",
    "stats.top": 10,
    "stats.showKpi": true,
    "stats.sections": ["links", "fresh", "nodes", "trend", "topTags", "stale", "dup", "orphan", "emptyNodes"]
  };
  function SitesView(props) {
    var lang = props.lang === "en" ? "en" : "zh";
    var cfg = configClient.useConfig(props.api, "sites", CFG_FALLBACK);
    if (!cfg.ready) {
      return h2("div", { style: { padding: "48px", textAlign: "center", fontSize: "12.5px", opacity: 0.6 } }, lang === "en" ? "Loading\u2026" : "\u8F7D\u5165\u4E2D\u2026");
    }
    return h2(SitesViewBody, Object.assign({}, props, { cfg: cfg.values }));
  }
  injectStyles({ id: "wb-addon-sites-css", css: cssText });
  host.registerAddon({
    id: "wb-addon-sites",
    version: "1.20.1",
    icon: icons.ICONS["globe"],
    views: [
      { id: "stats", icon: tabIcon("chart"), title: { zh: "\u7EDF\u8BA1", en: "Stats" }, component: statsView.SitesStatsView },
      { id: "sites", icon: tabIcon("globe"), title: { zh: "\u8BB0\u5F55", en: "Records" }, component: SitesView }
    ]
  });
  module.exports = { name: "dsh-workbench-sites", inject: [], apply: function() {
  } };
})();
    return module.exports;
  },
});
