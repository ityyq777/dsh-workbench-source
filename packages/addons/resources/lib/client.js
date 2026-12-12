// 由 scripts/build/build-addon-clients.mjs 生成；请修改对应 client/client.src.cjs 后重新构建。
window.__ModuleLoader__ = window.__ModuleLoader__ || { modules: {}, load: function (m) { this.modules[m.id] = m.factory; } };
window.__ModuleLoader__.load({
  id: "dsh-workbench-resources",
  factory: function (require) {
    var module = { exports: {} };
    var exports = module.exports;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// wb-shared:inject-styles
var require_inject_styles = __commonJS({
  "wb-shared:inject-styles"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] \u5BBF\u4E3B\u6CA1\u6709\u63D0\u4F9B\u5171\u4EAB\u5C42 window.__WB_SHARED__\uFF1Ainject-styles \u65E0\u6CD5\u52A0\u8F7D");
    if (t.version !== 2) {
      throw new Error("[wb-shared] \u5171\u4EAB\u8868\u7248\u672C\u4E0D\u5339\u914D\uFF1A\u63D2\u4EF6\u9700\u8981 v2\uFF0C\u5BBF\u4E3B\u662F v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "inject-styles")) {
      throw new Error("[wb-shared] \u5BBF\u4E3B\u5171\u4EAB\u8868\u7F3A\u5C11\u6A21\u5757 inject-styles\uFF0C\u8868\u7248\u672C " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["inject-styles"];
  }
});

// packages/addons/resources/client/ui/styles.cjs
var require_styles = __commonJS({
  "packages/addons/resources/client/ui/styles.cjs"(exports2, module2) {
    var CSS = [
      ".wbr-wrap{display:flex;flex-direction:column;gap:10px;width:100%;padding:14px 18px 20px;box-sizing:border-box;color:var(--wb-text);}",
      ".wbr-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}",
      ".wbr-crumb{display:flex;align-items:center;gap:2px;font-size:13px;color:var(--wb-muted);flex:1 1 220px;min-width:0;}",
      ".wbr-crumb .wbr-link{font-size:13px;color:var(--wb-text);}",
      ".wbr-search{flex:1 1 200px;min-width:140px;height:32px;padding:0 10px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-surface);color:var(--wb-text);font-size:13px;}",
      ".wbr-btn,.wbr-primary{height:32px;padding:0 12px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-surface);color:var(--wb-text);font-size:13px;cursor:pointer;}",
      ".wbr-btn:hover,.wbr-primary:hover{border-color:var(--wb-accent);}",
      ".wbr-primary{background:var(--wb-accent);border-color:var(--wb-accent);color:var(--wb-accent-text,#fff);}",
      ".wbr-btn.is-danger{color:var(--wb-danger);}",
      ".wbr-select{height:32px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-surface);color:var(--wb-text);font-size:13px;}",
      ".wbr-selbar{display:flex;align-items:center;gap:8px;padding:8px 10px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-card);font-size:13px;}",
      ".wbr-note{padding:8px 10px;border-radius:8px;background:var(--wb-card);border:1px solid var(--wb-border);font-size:13px;}",
      ".wbr-note.is-danger{color:var(--wb-danger);border-color:var(--wb-danger);}",
      ".wbr-table{display:flex;flex-direction:column;border:1px solid var(--wb-line);border-radius:12px;overflow:hidden;background:var(--wb-card);}",
      ".wbr-row{display:grid;grid-template-columns:28px minmax(160px,2fr) 90px 120px minmax(200px,auto);align-items:center;gap:8px;padding:8px 12px;border-top:1px solid var(--wb-line);font-size:13px;}",
      ".wbr-row:first-child{border-top:0;}",
      ".wbr-row.is-selected{background:var(--wb-surface);}",
      ".wbr-head{color:var(--wb-muted);font-size:12px;background:var(--wb-surface);}",
      ".wbr-name{display:flex;align-items:center;gap:8px;min-width:0;border:0;background:none;color:var(--wb-text);font-size:13px;text-align:left;cursor:pointer;padding:0;}",
      ".wbr-name span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}",
      ".wbr-meta,.wbr-state{color:var(--wb-muted);font-size:12px;white-space:nowrap;}",
      ".wbr-actions{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;}",
      ".wbr-link{border:0;background:none;color:var(--wb-accent);font-size:12px;cursor:pointer;padding:2px 0;}",
      ".wbr-link.is-danger{color:var(--wb-danger);}",
      ".wbr-chip{display:inline-block;padding:1px 8px;border-radius:999px;border:1px solid var(--wb-border);font-size:11px;color:var(--wb-muted);white-space:nowrap;}",
      ".wbr-chip.is-local{color:var(--wb-ok);border-color:var(--wb-ok);}",
      ".wbr-chip.is-warn{color:var(--wb-warn);border-color:var(--wb-warn);}",
      ".wbr-chip.is-danger{color:var(--wb-danger);border-color:var(--wb-danger);}",
      ".wbr-blank{padding:28px 16px;text-align:center;color:var(--wb-muted);font-size:13px;}",
      ".wbr-foot{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding-top:2px;}",
      ".wbr-quiet{margin-left:auto;color:var(--wb-muted);font-size:12px;}",
      ".wbr-empty{display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:36px 0;max-width:620px;}",
      ".wbr-empty h2{margin:0;font-size:18px;}",
      ".wbr-empty p{margin:0;color:var(--wb-muted);font-size:13px;line-height:1.7;}",
      ".wbr-cards{display:flex;flex-direction:column;gap:8px;}",
      ".wbr-card{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--wb-line);border-radius:12px;background:var(--wb-card);}",
      ".wbr-card .wbr-name{flex:1;}",
      ".wbr-card-actions{display:flex;gap:10px;margin-left:auto;}",
      ".wbr-health{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;}",
      ".wbr-kv{padding:10px 12px;border:1px solid var(--wb-line);border-radius:10px;background:var(--wb-card);}",
      ".wbr-kv b{display:block;font-size:12px;color:var(--wb-muted);font-weight:500;margin-bottom:4px;}",
      ".wbr-kv span{font-size:14px;}"
    ].join("\n");
    module2.exports = { CSS };
  }
});

// packages/addons/resources/client/ui/icons.cjs
var require_icons = __commonJS({
  "packages/addons/resources/client/ui/icons.cjs"(exports2, module2) {
    var React = require("react");
    var PATHS = {
      folder: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z",
      file: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Zm0 0v5h5",
      image: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Zm0 0v5h5M8 16l3-3 2 2 2-3 3 4",
      audio: "M9 18V6l10-2v12M9 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm10-2a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
      video: "M3 7a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Zm13 3 5-3v10l-5-3",
      archive: "M4 7h16v13H4Zm0-4h16v4H4Zm8 4v4m0 3v3",
      sync: "M21 12a9 9 0 0 1-15.5 6.2M3 12a9 9 0 0 1 15.5-6.2M3 18v-4h4m14-8v4h-4"
    };
    function Icon2(props) {
      var size = props.size || 16;
      return React.createElement(
        "svg",
        { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", className: "wbr-icon" },
        React.createElement("path", { d: PATHS[props.name] || PATHS.file })
      );
    }
    module2.exports = { Icon: Icon2 };
  }
});

// packages/addons/resources/client/views/store.cjs
var require_store = __commonJS({
  "packages/addons/resources/client/views/store.cjs"(exports2, module2) {
    var React = require("react");
    function useStore(api) {
      var [state, setState] = React.useState({
        loading: true,
        store: null,
        parentId: "0",
        trail: [],
        items: [],
        total: 0,
        query: "",
        selected: {},
        transfers: [],
        message: null,
        error: null
      });
      var call = React.useCallback(
        function(name, args) {
          return api.call(name, args || {});
        },
        [api]
      );
      var loadStore = React.useCallback(
        function() {
          return call("resources.storeStatus").then(function(store) {
            setState(function(s) {
              return Object.assign({}, s, { store, loading: false });
            });
            return store;
          });
        },
        [call]
      );
      var loadTree = React.useCallback(
        function(parentId, trail) {
          return call("resources.tree", { parentId }).then(function(r) {
            setState(function(s) {
              return Object.assign({}, s, {
                parentId,
                trail: trail || s.trail,
                items: r.items,
                total: r.total,
                loading: false,
                error: null
              });
            });
            return r;
          });
        },
        [call]
      );
      var search = React.useCallback(
        function(q) {
          if (!q) return loadTree(state.parentId, state.trail);
          return call("resources.list", { q, size: 100 }).then(function(r) {
            setState(function(s) {
              return Object.assign({}, s, { query: q, items: r.items, total: r.total, loading: false });
            });
          });
        },
        [call, loadTree, state.parentId, state.trail]
      );
      var open = React.useCallback(
        function(item) {
          if (item.kind === "dir") {
            setState(function(s) {
              return Object.assign({}, s, { trail: s.trail.concat([{ id: item.id, name: item.name }]) });
            });
            return loadTree(item.id);
          }
          if (item.blobState !== "local") {
            return call("resources.cloud", { action: "toLocal", ids: [item.id] }).then(function() {
              setState(function(s) {
                return Object.assign({}, s, { message: "\u5DF2\u52A0\u5165\u4E0B\u8F7D\u961F\u5217\uFF0C\u5B8C\u6210\u540E\u53EF\u6253\u5F00" });
              });
            });
          }
          window.open("/workbench/hooks/wb-addon-resource/content?id=" + encodeURIComponent(item.id), "_blank");
          return Promise.resolve();
        },
        [call, loadTree]
      );
      var toggle = React.useCallback(function(id) {
        setState(function(s) {
          var next = Object.assign({}, s.selected);
          if (next[id]) delete next[id];
          else next[id] = true;
          return Object.assign({}, s, { selected: next });
        });
      }, []);
      var clearSelection = React.useCallback(function() {
        setState(function(s) {
          return Object.assign({}, s, { selected: {} });
        });
      }, []);
      var selectedIds = Object.keys(state.selected);
      var run = React.useCallback(
        function(name, args, after) {
          return call(name, args).then(function(r) {
            if (after) after();
            return loadTree(state.parentId, state.trail).then(function() {
              return r;
            });
          });
        },
        [call, loadTree, state.parentId, state.trail]
      );
      var setMessage = React.useCallback(function(message) {
        setState(function(s) {
          return Object.assign({}, s, { message, error: null });
        });
      }, []);
      var setError = React.useCallback(function(error) {
        setState(function(s) {
          return Object.assign({}, s, { error, message: null });
        });
      }, []);
      return { state, setState, call, loadStore, loadTree, search, open, toggle, clearSelection, selectedIds, run, setMessage, setError };
    }
    module2.exports = { useStore };
  }
});

// packages/addons/resources/client/ui/format.cjs
var require_format = __commonJS({
  "packages/addons/resources/client/ui/format.cjs"(exports2, module2) {
    function bytes(n) {
      var v = Number(n) || 0;
      if (v < 1024) return v + " B";
      var units = ["KB", "MB", "GB", "TB"];
      var i = -1;
      do {
        v /= 1024;
        i += 1;
      } while (v >= 1024 && i < units.length - 1);
      return (v >= 10 ? v.toFixed(0) : v.toFixed(1)) + " " + units[i];
    }
    function iconOf(ext) {
      var e = String(ext || "").toLowerCase();
      if (/^(png|jpg|jpeg|gif|webp|bmp|svg|heic|avif)$/.test(e)) return "image";
      if (/^(mp3|wav|flac|aac|m4a|ogg|opus)$/.test(e)) return "audio";
      if (/^(mp4|mov|mkv|webm|avi)$/.test(e)) return "video";
      if (/^(zip|7z|rar|gz|tar|bz2|xz)$/.test(e)) return "archive";
      if (/^(md|txt|json|js|ts|cjs|mjs|py|java|sql|yml|yaml|toml|sh|css|html)$/.test(e)) return "file";
      return "file";
    }
    function time(ts) {
      if (!ts) return "";
      var d = new Date(Number(ts));
      if (Number.isNaN(d.getTime())) return "";
      var pad = function(n) {
        return (n < 10 ? "0" : "") + n;
      };
      return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
    }
    module2.exports = { bytes, iconOf, time };
  }
});

// packages/addons/resources/client/views/wide.cjs
var require_wide = __commonJS({
  "packages/addons/resources/client/views/wide.cjs"(exports2, module2) {
    var React = require("react");
    var useStore = require_store().useStore;
    var fmt = require_format();
    var Icon2 = require_icons().Icon;
    var h2 = React.createElement;
    function chip(item) {
      if (item.kind === "dir") return null;
      if (item.blobState === "local") return h2("span", { className: "wbr-chip is-local" }, "\u5DF2\u540C\u6B65");
      if (item.blobState === "corrupt") return h2("span", { className: "wbr-chip is-danger" }, "\u635F\u574F");
      if (item.blobState === "missing") return h2("span", { className: "wbr-chip is-warn" }, "\u7F3A\u5931");
      return h2("span", { className: "wbr-chip" }, "\u4EC5\u5143\u6570\u636E");
    }
    function Row(props) {
      var item = props.item;
      var selected = !!props.selected;
      return h2(
        "div",
        { className: "wbr-row" + (selected ? " is-selected" : "") },
        h2("input", { type: "checkbox", checked: selected, onChange: function() {
          props.onToggle(item.id);
        }, "aria-label": "\u9009\u62E9 " + item.name }),
        h2(
          "button",
          { className: "wbr-name", type: "button", onClick: function() {
            props.onOpen(item);
          }, title: item.name },
          h2(Icon2, { name: item.kind === "dir" ? "folder" : fmt.iconOf(item.ext), size: 16 }),
          h2("span", null, item.name)
        ),
        h2("span", { className: "wbr-meta" }, item.kind === "dir" ? "\u76EE\u5F55" : fmt.bytes(item.size)),
        h2("span", { className: "wbr-state" }, chip(item)),
        h2(
          "span",
          { className: "wbr-actions" },
          item.kind === "file" && item.blobState !== "local" ? h2("button", { type: "button", className: "wbr-link", onClick: function() {
            props.onSyncOne(item);
          } }, "\u540C\u6B65\u5230\u672C\u673A") : null,
          h2("button", { type: "button", className: "wbr-link", onClick: function() {
            props.onRename(item);
          } }, "\u6539\u540D"),
          item.kind === "dir" ? h2("button", { type: "button", className: "wbr-link", onClick: function() {
            props.onMove(item);
          } }, "\u79FB\u52A8") : null,
          h2("button", { type: "button", className: "wbr-link is-danger", onClick: function() {
            props.onDelete(item);
          } }, "\u5220\u9664")
        )
      );
    }
    function Wide2(props) {
      var store = useStore(props.api);
      var state = store.state;
      var [pathInput, setPathInput] = React.useState("");
      var [mode, setMode] = React.useState("copy");
      React.useEffect(function() {
        store.loadStore().then(function(s) {
          if (s.state === "ready") store.loadTree("0", []);
        });
      }, []);
      function importPath() {
        var source = window.prompt("\u8981\u7EB3\u7BA1\u7684\u7EDD\u5BF9\u8DEF\u5F84\uFF08\u6587\u4EF6\u6216\u76EE\u5F55\uFF09", pathInput);
        if (!source) return;
        var dirPath = window.prompt("\u653E\u8FDB\u5E93\u5185\u54EA\u4E2A\u76EE\u5F55\uFF1F\u7559\u7A7A\u8868\u793A\u6839\u76EE\u5F55", "/");
        store.call("resources.import", { sourcePath: source, mode, targetDirPath: dirPath === "/" ? "" : dirPath, createDirs: true }).then(function(r) {
          store.setMessage(r.state === "done" ? "\u5DF2\u5BFC\u5165" : "\u90E8\u5206\u5BFC\u5165\uFF0C\u5931\u8D25 " + (r.failed || 0) + " \u4E2A");
          return store.loadTree(state.parentId, state.trail);
        }).catch(function(e) {
          store.setError(e.message);
        });
      }
      function initRoot() {
        var root = window.prompt("\u9009\u62E9\u5BF9\u8C61\u5E93\u6839\u76EE\u5F55\uFF08\u7EDD\u5BF9\u8DEF\u5F84\uFF09", "/Users/me/Resources");
        if (!root) return;
        store.call("wb.configCenterSet", { domain: "wb-addon-resource", values: { "store.rootPath": root } }).then(function() {
          store.loadStore().then(function(s) {
            if (s.state === "ready") store.loadTree("0", []);
          });
        }).catch(function(e) {
          store.setError(e.message);
        });
      }
      var storeInfo = state.store;
      if (!state.loading && storeInfo && storeInfo.state !== "ready") {
        return h2(
          "div",
          { className: "wbr-wrap" },
          h2(
            "div",
            { className: "wbr-empty" },
            h2("h2", null, "\u8FD8\u6CA1\u6709\u8D44\u6E90\u5E93"),
            h2("p", null, "\u9009\u4E00\u4E2A\u672C\u673A\u76EE\u5F55\u4F5C\u4E3A\u5BF9\u8C61\u5E93\u6839\u8DEF\u5F84\u3002\u4E0D\u540C\u8BBE\u5907\u53EF\u4EE5\u9009\u4E0D\u540C\u76EE\u5F55\uFF0C\u5E93\u91CC\u7684\u5185\u5BB9\u6309 sha256 \u5BF9\u9F50\u3002"),
            h2("button", { type: "button", className: "wbr-primary", onClick: initRoot }, "\u9009\u62E9\u6839\u76EE\u5F55")
          )
        );
      }
      var selectedCount = store.selectedIds.length;
      return h2(
        "div",
        { className: "wbr-wrap" },
        h2(
          "div",
          { className: "wbr-bar" },
          h2(
            "div",
            { className: "wbr-crumb" },
            h2("button", { type: "button", className: "wbr-link", onClick: function() {
              store.setState(function(s) {
                return Object.assign({}, s, { trail: [] });
              });
              store.loadTree("0", []);
            } }, "\u8D44\u6E90"),
            state.trail.map(function(node) {
              return h2("span", { key: node.id }, " / ", h2("button", { type: "button", className: "wbr-link", onClick: function() {
                store.loadTree(node.id, state.trail.slice(0, state.trail.indexOf(node) + 1));
              } }, node.name));
            })
          ),
          h2("input", { className: "wbr-search", placeholder: "\u641C\u7D22\u540D\u5B57\u6216\u5907\u6CE8", value: state.query, onChange: function(e) {
            store.setState(function(s) {
              return Object.assign({}, s, { query: e.target.value });
            });
            store.search(e.target.value);
          } }),
          h2("button", { type: "button", className: "wbr-btn", onClick: importPath }, "\u5BFC\u5165"),
          h2(
            "select",
            { className: "wbr-select", value: mode, onChange: function(e) {
              setMode(e.target.value);
            }, "aria-label": "\u5BFC\u5165\u65B9\u5F0F" },
            h2("option", { value: "copy" }, "\u590D\u5236"),
            h2("option", { value: "move" }, "\u8FC1\u79FB")
          ),
          h2("button", { type: "button", className: "wbr-btn", onClick: function() {
            store.call("resources.scan", {}).then(function(r) {
              store.setMessage("\u5DE1\u68C0\u5B8C\u6210\uFF1A\u5BF9\u8C61 " + r.objects + "\uFF0C\u7F3A\u5931 " + r.missing);
            });
          } }, "\u5DE1\u68C0"),
          h2("button", { type: "button", className: "wbr-btn", onClick: function() {
            store.call("resources.cloud", { action: "drain" }).then(function(r) {
              store.setMessage("\u5904\u7406\u4E86 " + r.processed + " \u4E2A\u4F20\u8F93");
            });
          } }, "\u540C\u6B65\u961F\u5217"),
          h2("button", { type: "button", className: "wbr-btn", onClick: initRoot }, "\u5E93\u8BBE\u7F6E")
        ),
        selectedCount ? h2(
          "div",
          { className: "wbr-selbar" },
          h2("span", null, "\u5DF2\u9009 " + selectedCount + " \u9879"),
          h2("button", { type: "button", className: "wbr-btn", onClick: function() {
            store.call("resources.cloud", { action: "toLocal", ids: store.selectedIds }).then(function(r) {
              store.setMessage("\u5DF2\u6392\u961F " + r.queued + " \u4E2A\u4E0B\u8F7D");
              store.clearSelection();
            });
          } }, "\u540C\u6B65\u5230\u672C\u673A"),
          h2("button", { type: "button", className: "wbr-btn", onClick: function() {
            store.call("resources.cloud", { action: "toCloud", ids: store.selectedIds }).then(function(r) {
              store.setMessage("\u5DF2\u6392\u961F " + r.queued + " \u4E2A\u4E0A\u4F20");
              store.clearSelection();
            });
          } }, "\u4E0A\u4F20\u5230\u4E91\u7AEF"),
          h2("button", { type: "button", className: "wbr-btn is-danger", onClick: function() {
            if (!window.confirm("\u5220\u9664\u6240\u9009 " + selectedCount + " \u9879\u5230\u56DE\u6536\u7AD9\uFF1F")) return;
            store.run("resources.delete", { ids: store.selectedIds, recursive: true }, store.clearSelection).then(function() {
              store.setMessage("\u5DF2\u79FB\u5165\u56DE\u6536\u7AD9");
            });
          } }, "\u5220\u9664"),
          h2("button", { type: "button", className: "wbr-btn", onClick: store.clearSelection }, "\u53D6\u6D88")
        ) : null,
        state.error ? h2("div", { className: "wbr-note is-danger" }, state.error) : null,
        state.message ? h2("div", { className: "wbr-note" }, state.message) : null,
        h2(
          "div",
          { className: "wbr-table" },
          h2(
            "div",
            { className: "wbr-row wbr-head" },
            h2("span", null, ""),
            h2("span", null, "\u540D\u79F0"),
            h2("span", null, "\u5927\u5C0F"),
            h2("span", null, "\u672C\u673A\u5B57\u8282"),
            h2("span", null, "\u64CD\u4F5C")
          ),
          state.items.length === 0 && !state.loading ? h2("div", { className: "wbr-blank" }, state.query ? "\u6CA1\u6709\u5339\u914D\u7684\u8D44\u6E90" : "\u8FD9\u4E2A\u76EE\u5F55\u8FD8\u662F\u7A7A\u7684\uFF0C\u70B9\u53F3\u4E0A\u89D2\u5BFC\u5165\u6587\u4EF6\u6216\u65B0\u5EFA\u76EE\u5F55") : state.items.map(function(item) {
            return h2(Row, {
              key: item.id,
              item,
              selected: !!state.selected[item.id],
              onToggle: store.toggle,
              onOpen: store.open,
              onSyncOne: function() {
                store.call("resources.cloud", { action: "toLocal", ids: [item.id] }).then(function() {
                  store.setMessage("\u5DF2\u52A0\u5165\u4E0B\u8F7D\u961F\u5217");
                });
              },
              onRename: function() {
                var name = window.prompt("\u65B0\u540D\u5B57", item.name);
                if (name) store.run("resources.rename", { id: item.id, name }).then(function() {
                  store.setMessage("\u5DF2\u6539\u540D");
                });
              },
              onMove: function() {
                var path = window.prompt("\u79FB\u52A8\u5230\u5E93\u5185\u54EA\u4E2A\u76EE\u5F55", "/");
                if (path !== null) store.run("resources.move", { ids: [item.id], targetDirPath: path === "/" ? "" : path }).then(function() {
                  store.setMessage("\u5DF2\u79FB\u52A8");
                });
              },
              onDelete: function() {
                if (!window.confirm("\u5220\u9664\u300C" + item.name + "\u300D\uFF1F\u76EE\u5F55\u4F1A\u8FDE\u540C\u5185\u5BB9\u4E00\u8D77\u8FDB\u56DE\u6536\u7AD9")) return;
                store.run("resources.delete", { ids: [item.id], recursive: true }).then(function() {
                  store.setMessage("\u5DF2\u79FB\u5165\u56DE\u6536\u7AD9");
                });
              }
            });
          })
        ),
        h2(
          "div",
          { className: "wbr-foot" },
          h2("button", { type: "button", className: "wbr-btn", onClick: function() {
            var name = window.prompt("\u65B0\u76EE\u5F55\u540D");
            if (name) store.run("resources.mkdir", { parentId: state.parentId, name }).then(function() {
              store.setMessage("\u5DF2\u65B0\u5EFA\u76EE\u5F55");
            });
          } }, "\u65B0\u5EFA\u76EE\u5F55"),
          h2("button", { type: "button", className: "wbr-btn", onClick: function() {
            store.call("resources.gc", {}).then(function(r) {
              store.setMessage("\u56DE\u6536 " + r.blobs + " \u4E2A\u65E0\u5F15\u7528\u5BF9\u8C61");
            });
          } }, "\u6E05\u7406"),
          storeInfo ? h2("span", { className: "wbr-quiet" }, "\u672C\u673A " + fmt.bytes(storeInfo.usedBytes) + " / " + fmt.bytes(storeInfo.quotaBytes) + " \xB7 " + storeInfo.nodes + " \u4E2A\u8282\u70B9") : null
        )
      );
    }
    module2.exports = { Wide: Wide2 };
  }
});

// packages/addons/resources/client/views/narrow.cjs
var require_narrow = __commonJS({
  "packages/addons/resources/client/views/narrow.cjs"(exports2, module2) {
    var React = require("react");
    var useStore = require_store().useStore;
    var fmt = require_format();
    var Icon2 = require_icons().Icon;
    var h2 = React.createElement;
    function chip(item) {
      if (item.kind === "dir") return h2("span", { className: "wbr-chip" }, "\u76EE\u5F55");
      if (item.blobState === "local") return h2("span", { className: "wbr-chip is-local" }, "\u5DF2\u540C\u6B65");
      if (item.blobState === "corrupt") return h2("span", { className: "wbr-chip is-danger" }, "\u635F\u574F");
      if (item.blobState === "missing") return h2("span", { className: "wbr-chip is-warn" }, "\u7F3A\u5931");
      return h2("span", { className: "wbr-chip" }, "\u4EC5\u5143\u6570\u636E");
    }
    function Narrow2(props) {
      var store = useStore(props.api);
      var state = store.state;
      React.useEffect(function() {
        store.loadStore().then(function(s) {
          if (s.state === "ready") store.loadTree("0", []);
        });
      }, []);
      function importPath() {
        var source = window.prompt("\u8981\u7EB3\u7BA1\u7684\u7EDD\u5BF9\u8DEF\u5F84", "");
        if (!source) return;
        var move = window.confirm("\u9009\u300C\u786E\u5B9A\u300D\u8868\u793A\u8FC1\u79FB\uFF08\u6E90\u6587\u4EF6\u5220\u9664\uFF09\uFF0C\u300C\u53D6\u6D88\u300D\u8868\u793A\u590D\u5236\uFF08\u6E90\u6587\u4EF6\u4FDD\u7559\uFF09");
        store.call("resources.import", { sourcePath: source, mode: move ? "move" : "copy", targetDirPath: "", createDirs: true }).then(function() {
          store.setMessage("\u5DF2\u5BFC\u5165");
          return store.loadTree(state.parentId, state.trail);
        }).catch(function(e) {
          store.setError(e.message);
        });
      }
      var storeInfo = state.store;
      var parent = state.trail.length ? state.trail[state.trail.length - 1] : null;
      var parentTrail = state.trail.slice(0, -1);
      if (!state.loading && storeInfo && storeInfo.state !== "ready") {
        return h2(
          "div",
          { className: "wbr-wrap" },
          h2(
            "div",
            { className: "wbr-empty" },
            h2("h2", null, "\u8FD8\u6CA1\u6709\u8D44\u6E90\u5E93"),
            h2("p", null, "\u9009\u4E00\u4E2A\u672C\u673A\u76EE\u5F55\u4F5C\u4E3A\u5BF9\u8C61\u5E93\u6839\u8DEF\u5F84\u3002"),
            h2("button", { type: "button", className: "wbr-primary", onClick: function() {
              var root = window.prompt("\u5BF9\u8C61\u5E93\u6839\u76EE\u5F55\uFF08\u7EDD\u5BF9\u8DEF\u5F84\uFF09", "");
              if (!root) return;
              store.call("wb.configCenterSet", { domain: "wb-addon-resource", values: { "store.rootPath": root } }).then(function() {
                store.loadStore().then(function(s) {
                  if (s.state === "ready") store.loadTree("0", []);
                });
              });
            } }, "\u9009\u62E9\u6839\u76EE\u5F55")
          )
        );
      }
      return h2(
        "div",
        { className: "wbr-wrap" },
        h2(
          "div",
          { className: "wbr-bar" },
          h2("button", { type: "button", className: "wbr-btn", onClick: function() {
            store.loadTree(parent ? parent.id : "0", parentTrail);
          } }, "\u8FD4\u56DE"),
          h2("span", { className: "wbr-crumb" }, state.trail.length ? state.trail[state.trail.length - 1].name : "\u8D44\u6E90"),
          h2("button", { type: "button", className: "wbr-btn", onClick: importPath }, "\u5BFC\u5165")
        ),
        state.error ? h2("div", { className: "wbr-note is-danger" }, state.error) : null,
        state.message ? h2("div", { className: "wbr-note" }, state.message) : null,
        h2(
          "div",
          { className: "wbr-cards" },
          state.items.map(function(item) {
            return h2(
              "div",
              { key: item.id, className: "wbr-card" },
              h2(
                "button",
                { type: "button", className: "wbr-name", onClick: function() {
                  store.open(item);
                } },
                h2(Icon2, { name: item.kind === "dir" ? "folder" : fmt.iconOf(item.ext), size: 18 }),
                h2("span", null, item.name)
              ),
              h2("span", { className: "wbr-meta" }, item.kind === "dir" ? "" : fmt.bytes(item.size)),
              chip(item),
              h2(
                "span",
                { className: "wbr-card-actions" },
                item.kind === "file" && item.blobState !== "local" ? h2("button", { type: "button", className: "wbr-link", onClick: function() {
                  store.call("resources.cloud", { action: "toLocal", ids: [item.id] }).then(function() {
                    store.setMessage("\u5DF2\u52A0\u5165\u4E0B\u8F7D\u961F\u5217");
                  });
                } }, "\u540C\u6B65") : null,
                h2("button", { type: "button", className: "wbr-link is-danger", onClick: function() {
                  if (!window.confirm("\u5220\u9664\u300C" + item.name + "\u300D\uFF1F")) return;
                  store.run("resources.delete", { ids: [item.id], recursive: true }).then(function() {
                    store.setMessage("\u5DF2\u79FB\u5165\u56DE\u6536\u7AD9");
                  });
                } }, "\u5220\u9664")
              )
            );
          }),
          state.items.length === 0 && !state.loading ? h2("div", { className: "wbr-blank" }, "\u8FD9\u91CC\u8FD8\u6CA1\u6709\u8D44\u6E90") : null
        ),
        h2(
          "div",
          { className: "wbr-foot" },
          h2("button", { type: "button", className: "wbr-btn", onClick: function() {
            var name = window.prompt("\u65B0\u76EE\u5F55\u540D");
            if (name) store.run("resources.mkdir", { parentId: state.parentId, name }).then(function() {
              store.setMessage("\u5DF2\u65B0\u5EFA\u76EE\u5F55");
            });
          } }, "\u65B0\u5EFA\u76EE\u5F55"),
          h2("button", { type: "button", className: "wbr-btn", onClick: function() {
            store.call("resources.cloud", { action: "drain" }).then(function(r) {
              store.setMessage("\u5904\u7406\u4E86 " + r.processed + " \u4E2A\u4F20\u8F93");
            });
          } }, "\u540C\u6B65\u961F\u5217"),
          storeInfo ? h2("span", { className: "wbr-quiet" }, fmt.bytes(storeInfo.usedBytes) + " / " + fmt.bytes(storeInfo.quotaBytes)) : null
        )
      );
    }
    module2.exports = { Narrow: Narrow2 };
  }
});

// packages/addons/resources/client/views/health.cjs
var require_health = __commonJS({
  "packages/addons/resources/client/views/health.cjs"(exports2, module2) {
    var React = require("react");
    var fmt = require_format();
    var h2 = React.createElement;
    function Health2(props) {
      var api = props.api;
      var [data, setData] = React.useState(null);
      var [error, setError] = React.useState(null);
      React.useEffect(function() {
        Promise.all([api.call("resources.storeStatus", {}), api.call("resources.stats", {}), api.call("resources.transfers", { limit: 20 })]).then(function(r) {
          setData({ store: r[0], stats: r[1], transfers: r[2] });
        }).catch(function(e) {
          setError(e.message);
        });
      }, [api]);
      if (error) return h2("div", { className: "wbr-wrap" }, h2("div", { className: "wbr-note is-danger" }, error));
      if (!data) return h2("div", { className: "wbr-wrap" }, h2("div", { className: "wbr-blank" }, "\u8BFB\u53D6\u4E2D\u2026"));
      var store = data.store || {};
      var stats = data.stats || {};
      var items = data.transfers && data.transfers.items || [];
      return h2(
        "div",
        { className: "wbr-wrap" },
        h2("div", { className: "wbr-bar" }, h2("strong", null, "\u5BF9\u8C61\u5E93\u72B6\u6001")),
        h2(
          "div",
          { className: "wbr-health" },
          h2("div", { className: "wbr-kv" }, h2("b", null, "\u6839\u8DEF\u5F84"), h2("span", null, store.rootPath || "\u672A\u521D\u59CB\u5316")),
          h2("div", { className: "wbr-kv" }, h2("b", null, "\u5E03\u5C40"), h2("span", null, store.layout || "-")),
          h2("div", { className: "wbr-kv" }, h2("b", null, "\u672C\u673A\u5360\u7528"), h2("span", null, fmt.bytes(store.usedBytes) + " / " + fmt.bytes(store.quotaBytes))),
          h2("div", { className: "wbr-kv" }, h2("b", null, "\u6587\u4EF6 / \u76EE\u5F55"), h2("span", null, String(stats.files || 0) + " / " + String(stats.dirs || 0))),
          h2("div", { className: "wbr-kv" }, h2("b", null, "\u672C\u673A\u5B57\u8282"), h2("span", null, String(stats.localBlobs || 0) + " \u4EFD \xB7 " + fmt.bytes(stats.bytes))),
          h2("div", { className: "wbr-kv" }, h2("b", null, "\u56DE\u6536\u7AD9"), h2("span", null, String((stats.trash || []).length || stats.trash || 0)))
        ),
        h2("div", { className: "wbr-bar" }, h2("strong", null, "\u6700\u8FD1\u4F20\u8F93")),
        h2(
          "div",
          { className: "wbr-table" },
          items.length === 0 ? h2("div", { className: "wbr-blank" }, "\u961F\u5217\u4E3A\u7A7A") : items.map(function(t) {
            return h2(
              "div",
              { className: "wbr-row", key: t.id, style: { gridTemplateColumns: "minmax(120px,1fr) 80px 120px 90px" } },
              h2("span", null, t.sha256.slice(0, 12) + "\u2026"),
              h2("span", { className: "wbr-meta" }, t.direction === "up" ? "\u4E0A\u4F20" : "\u4E0B\u8F7D"),
              h2("span", { className: "wbr-meta" }, fmt.bytes(t.bytesDone) + " / " + fmt.bytes(t.bytesTotal)),
              h2("span", { className: "wbr-meta" }, t.state)
            );
          })
        )
      );
    }
    module2.exports = { Health: Health2 };
  }
});

// packages/addons/resources/client/client.src.cjs
var host = window.__WB_HOST__;
if (host) {
  let tabIcon2 = function(name) {
    return function ResourceTabIcon() {
      return h(Icon, { name, size: 14 });
    };
  };
  tabIcon = tabIcon2;
  injectStyles = require_inject_styles();
  injectStyles({ id: "wb-addon-resource-style", css: require_styles().CSS, addon: "wb-addon-resource" });
  h = require("react").createElement;
  Icon = require_icons().Icon;
  Wide = require_wide().Wide;
  Narrow = require_narrow().Narrow;
  Health = require_health().Health;
  host.registerAddon({
    id: "wb-addon-resource",
    version: "0.1.0",
    icon: tabIcon2("folder"),
    views: [
      {
        id: "resources",
        icon: tabIcon2("folder"),
        title: { zh: "\u8D44\u6E90", en: "Resources" },
        component: Wide,
        display: [{ id: "narrow", when: { maxWidth: 759 }, component: Narrow }]
      },
      {
        id: "health",
        icon: tabIcon2("sync"),
        title: { zh: "\u540C\u6B65", en: "Sync" },
        component: Health
      }
    ]
  });
} else console.error("[wb-addon-resource] Missing workbench host");
var injectStyles;
var h;
var Icon;
var Wide;
var Narrow;
var Health;
var tabIcon;
module.exports = { name: "dsh-workbench-resources", inject: [], apply: function() {
} };
    return module.exports;
  },
});
