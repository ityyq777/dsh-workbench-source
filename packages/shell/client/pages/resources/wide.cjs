"use strict";
/**
 * 资源管理器：按文件管理器的方式组织页面。
 *
 * - 顶部：返回、面包屑、搜索、列表/网格切换、导入、新建目录、回收站、设置。
 * - 主体：列表（默认）或网格；单击选中、目录单击进入、双击/Enter 打开，批量操作统一走右键菜单。
 * - 底部：项数、已选数量、本机用量；选择模式只给已选数量与清空入口，不再重复批量按钮。
 * 交互只调用 resources.* action，不直接碰数据表；按钮与输入框用宿主全局类。
 */
var React = require("react");
var h = React.createElement;
var useStore = require("./store.cjs").useStore;
var fmt = require("./format.cjs");
var Icon = require("./icons.cjs").Icon;
var dialogs = require("./dialogs.cjs");
var OpenWith = require("./openwith.cjs");

function badgeOf(item) {
  if (item.kind === "dir") return null;
  if (item.blobState === "local") return { tone: "ok", text: "已同步" };
  if (item.blobState === "corrupt") return { tone: "bad", text: "损坏" };
  if (item.blobState === "missing") return { tone: "warn", text: "缺失" };
  return { tone: "", text: "仅元数据" };
}

function Pill(props) {
  var b = props.badge;
  if (!b) return null;
  var tip = props.hint || "";
  return h("span", { className: "wb-badge wbrs-badge" + (b.tone ? " " + b.tone : ""), title: tip }, b.text);
}

function when(ts) {
  if (!ts) return "";
  var d = new Date(ts);
  if (isNaN(d.getTime())) return "";
  var pad = function (n) {
    return n < 10 ? "0" + n : String(n);
  };
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
}

function iconOf(item) {
  return item.kind === "dir" ? "folder" : fmt.iconOf(item.ext);
}

function sortItems(items, sort) {
  var list = items.slice();
  var key = sort.key;
  var dir = sort.dir === "desc" ? -1 : 1;
  list.sort(function (a, b) {
    if ((a.kind === "dir") !== (b.kind === "dir")) return a.kind === "dir" ? -1 : 1;
    var av = key === "name" ? String(a.name || "").toLowerCase() : key === "size" ? Number(a.size) || 0 : Number(a.updatedAt) || 0;
    var bv = key === "name" ? String(b.name || "").toLowerCase() : key === "size" ? Number(b.size) || 0 : Number(b.updatedAt) || 0;
    if (av < bv) return -1 * dir;
    if (av > bv) return 1 * dir;
    return 0;
  });
  return list;
}

function FilesView(props) {
  var store = useStore(props.api);
  var state = store.state;
  var dialogState = React.useState(null);
  var dialog = dialogState[0];
  var setDialog = dialogState[1];
  var settingsState = React.useState(false);
  var showSettings = settingsState[0];
  var setShowSettings = settingsState[1];
  var viewState = React.useState(function () {
    try {
      return window.localStorage.getItem("wbrs-view") === "grid" ? "grid" : "list";
    } catch (e) {
      return "list";
    }
  });
  var viewMode = viewState[0];
  var setViewMode = viewState[1];
  var sortState = React.useState({ key: "name", dir: "asc" });
  var sort = sortState[0];
  var setSort = sortState[1];
  var menuState = React.useState(null);
  var menu = menuState[0];
  var setMenu = menuState[1];
  var selModeState = React.useState(false);
  var selectionMode = selModeState[0];
  var setSelectionMode = selModeState[1];
  var openWithState = React.useState(null);
  var openWith = openWithState[0];
  var setOpenWith = openWithState[1];
  var openOptsState = React.useState({ prefs: {} });
  var openOpts = openOptsState[0];
  var setOpenOpts = openOptsState[1];
  var openAppsState = React.useState({ loading: false, apps: [], error: "", default: null });
  var openApps = openAppsState[0];
  var setOpenApps = openAppsState[1];
  var autoDownloadState = React.useState(false);
  var autoDownload = autoDownloadState[0];
  var setAutoDownload = autoDownloadState[1];
  var downloadTargetState = React.useState(null);
  var downloadTarget = downloadTargetState[0];
  var setDownloadTarget = downloadTargetState[1];

  React.useEffect(function () {
    store.loadStore().then(function (s) {
      if (s.state === "ready") store.loadTree("0", []);
    });
    var alive = true;
    loadAutoDownload();
    store
      .call("resources.openOptions", {})
      .then(function (r) {
        if (alive) setOpenOpts({ prefs: (r && r.prefs) || {} });
      })
      .catch(function () {
        /* 打开方式列表读不到时双击会退回弹窗，由弹窗里再提示错误 */
      });
    return function () {
      alive = false;
    };
  }, []);

  React.useEffect(function () {
    if (!menu) return undefined;
    var close = function () {
      setMenu(null);
    };
    window.addEventListener("click", close);
    window.addEventListener("keydown", close);
    return function () {
      window.removeEventListener("click", close);
      window.removeEventListener("keydown", close);
    };
  }, [menu]);

  function changeView(mode) {
    setViewMode(mode);
    try {
      window.localStorage.setItem("wbrs-view", mode);
    } catch (e) {
      /* 本地存储不可用时只影响本次会话 */
    }
  }

  function refresh() {
    store.loadTree(state.parentId, state.trail);
  }

  function loadAutoDownload() {
    return store
      .call("wb.configGet", {})
      .then(function (r) {
        setAutoDownload(!!(r && r.values && r.values["ui.autoDownloadOnOpen"]));
      })
      .catch(function () {
        /* 配置读不到时按默认值 false 处理，双击未下载文件先询问 */
      });
  }

  function goUp() {
    if (!state.trail.length) return;
    var trail = state.trail.slice(0, -1);
    store.loadTree(trail.length ? trail[trail.length - 1].id : "0", trail);
  }

  function prefOf(item) {
    return openOpts.prefs[OpenWith.normExt(item.ext)] || null;
  }

  function invokeOpen(item, appId, remember) {
    return store.call("resources.open", { id: item.id, appId: appId, remember: !!remember }).then(function (r) {
      var ext = OpenWith.normExt(r && r.ext != null ? r.ext : item.ext);
      if (remember) {
        setOpenOpts(function (old) {
          var prefs = Object.assign({}, old.prefs);
          prefs[ext] = { id: r.appId, name: r.appName || appId };
          return Object.assign({}, old, { prefs: prefs });
        });
      }
      store.setMessage("已用 " + ((r && r.appName) || "系统应用") + " 打开：" + item.name);
      return r;
    });
  }

  // 宿主 action 把业务错误码拼在 message 开头（如 "need_app：..."），这里统一取回码值。
  function openErrorCode(e) {
    if (!e) return "";
    if (e.code) return String(e.code);
    var m = /^([a-z][a-z0-9_]*)[：:]/.exec(String(e.message || ""));
    return m ? m[1] : "";
  }

  function open(item) {
    if (item.kind === "dir") return store.open(item);
    if (item.blobState !== "local") return requestDownload(item);
    return store
      .call("resources.open", { id: item.id, remember: false })
      .then(function (r) {
        store.setMessage("已用 " + ((r && r.appName) || "系统应用") + " 打开：" + item.name);
        return r;
      })
      .catch(function (e) {
        var code = openErrorCode(e);
        if (code === "need_app" || code === "bad_app" || code === "no_apps") {
          openWithDialog(item, code === "need_app" ? "" : (e && e.message) || "");
          return;
        }
        store.setError((e && e.message) || "打开失败");
      });
  }

  function loadOpenApps(item, errorHint) {
    var ext = OpenWith.normExt(item.ext);
    setOpenApps({ loading: true, apps: [], error: errorHint || "", default: prefOf(item) });
    return store
      .call("resources.openOptions", { id: item.id })
      .then(function (r) {
        if (r && r.prefs) {
          setOpenOpts(function (old) {
            return Object.assign({}, old, { prefs: r.prefs });
          });
        }
        setOpenApps({
          loading: false,
          apps: (r && r.apps) || [],
          error: (r && r.error) || errorHint || "",
          default: (r && r.default) || null,
        });
      })
      .catch(function (e) {
        setOpenApps(function (old) {
          return Object.assign({}, old, { loading: false, error: (e && e.message) || "读取系统应用失败" });
        });
      });
  }

  function openWithDialog(item, errorHint) {
    if (item.kind !== "file") return store.open(item);
    if (item.blobState !== "local") return requestDownload(item);
    setOpenWith(item);
    loadOpenApps(item, errorHint || "");
    return Promise.resolve();
  }

  // 双击未下载到本机的文件：配置开启时直接入队；默认关闭，先弹窗询问是否下载。
  function requestDownload(item) {
    if (autoDownload) {
      syncOne(item);
      return Promise.resolve();
    }
    setDownloadTarget(item);
    return Promise.resolve();
  }

  function toggleSelectionMode() {
    if (selectionMode) {
      setSelectionMode(false);
      store.clearSelection();
    } else {
      setSelectionMode(true);
    }
  }

  function clickItem(item, e) {
    if (selectionMode) return store.toggle(item.id);
    if (item.kind === "dir" && !(e.metaKey || e.ctrlKey)) return store.open(item);
    selectOnly(item, e.metaKey || e.ctrlKey);
    return undefined;
  }

  function queueSelected(action) {
    return store
      .call("resources.cloud", { action: action, ids: store.selectedIds })
      .then(function (r) {
        store.setMessage((action === "toLocal" ? "已排队下载 " : "已排队上传 ") + (r.queued || 0) + " 个");
        store.clearSelection();
      })
      .catch(function (e) {
        store.setError((e && e.message) || "操作失败");
      });
  }

  function syncOne(item) {
    store
      .call("resources.cloud", { action: "toLocal", ids: [item.id] })
      .then(function (r) {
        store.setMessage("已加入下载队列" + (r && r.queued ? "（" + r.queued + "）" : "") + "，完成后可打开");
      })
      .catch(function (e) {
        store.setError(e.message);
      });
  }

  function selectOnly(item, additive) {
    if (additive) return store.toggle(item.id);
    store.setState(function (s) {
      var next = {};
      next[item.id] = true;
      return Object.assign({}, s, { selected: next });
    });
  }

  function openMenu(e, item) {
    e.preventDefault();
    e.stopPropagation();
    if (item && !state.selected[item.id]) selectOnly(item, false);
    setMenu({ x: Math.min(e.clientX, window.innerWidth - 200), y: Math.min(e.clientY, window.innerHeight - 260) });
  }

  var info = state.store;
  var items = sortItems(state.items, sort);
  var selected = store.selectedIds;
  var selectedItems = items.filter(function (i) {
    return state.selected[i.id];
  });

  // 库不可用（根目录被移走、权限不足、布局不符）时先给恢复入口，不显示空列表。
  if (!state.loading && info && info.state !== "ready") {
    return h(
      "div",
      { className: "wbrs-stack" },
      h(
        "div",
        { className: "wbrs-empty" },
        h("span", { className: "wbrs-ico" }, h(Icon, { name: "folder", size: 36 })),
        h("strong", null, "对象库未就绪"),
        h(
          "p",
          null,
          (info.rootPath ? "根目录：" + info.rootPath + "。" : "") +
            "默认库在 ~/.dsh/workbench/resources；如果目录被移走或权限不足，修好后点「重新检测」。",
        ),
        h(
          "div",
          { className: "wbrs-inline" },
          h(
            "button",
            {
              type: "button",
              className: "wb-btn ghost",
              onClick: function () {
                store.loadStore().then(function (s) {
                  if (s.state === "ready") store.loadTree("0", []);
                });
              },
            },
            "重新检测",
          ),
          h("button", { type: "button", className: "wb-btn", onClick: function () { setShowSettings(true); } }, "查看设置"),
        ),
      ),
      showSettings
        ? h(dialogs.SettingsDialog, {
            api: props.api,
            lang: props.lang,
            onClose: function () {
              setShowSettings(false);
            },
            onDone: function () {
              store.loadStore().then(function (s) {
                if (s.state === "ready") store.loadTree("0", []);
              });
            },
          })
        : null,
    );
  }

  var dialogNode = null;
  if (dialog === "import")
    dialogNode = h(dialogs.ImportDialog, {
      api: props.api,
      targetDirId: state.parentId,
      targetLabel: state.trail.length ? state.trail[state.trail.length - 1].name : "库根",
      onClose: function () {
        setDialog(null);
      },
      onDone: refresh,
    });
  if (dialog === "mkdir")
    dialogNode = h(dialogs.NameDialog, {
      api: props.api,
      mode: "mkdir",
      parentId: state.parentId,
      onClose: function () {
        setDialog(null);
      },
      onDone: refresh,
    });
  if (dialog && dialog.rename)
    dialogNode = h(dialogs.NameDialog, {
      api: props.api,
      mode: "rename",
      id: dialog.rename.id,
      initial: dialog.rename.name,
      onClose: function () {
        setDialog(null);
      },
      onDone: refresh,
    });
  if (dialog && dialog.move)
    dialogNode = h(dialogs.MoveDialog, {
      api: props.api,
      ids: dialog.move.ids,
      onClose: function () {
        setDialog(null);
      },
      onDone: refresh,
    });
  if (dialog && dialog.del)
    dialogNode = h(dialogs.ConfirmDialog, {
      api: props.api,
      title: "移入回收站",
      message: "删除「" + dialog.del.label + "」？目录会连同内容一起进回收站，之后可以恢复。",
      confirmText: "移入回收站",
      action: "resources.delete",
      args: { ids: dialog.del.ids, recursive: true },
      onClose: function () {
        setDialog(null);
      },
      onDone: function () {
        store.clearSelection();
        refresh();
        store.setMessage("已移入回收站");
      },
    });

  var body = null;
  if (state.items.length === 0 && !state.loading) {
    body = h(
      "div",
      { className: "wbrs-empty" },
      h(Icon, { name: state.query ? "search" : "folder", size: 34 }),
      h("strong", null, state.query ? "没有匹配的文件" : "这个目录是空的"),
      h("p", null, state.query ? "换个关键词，或清空搜索框。" : "点上方「导入」把文件或目录收进来，也可以先新建目录。"),
      state.query
        ? null
        : h(
            "div",
            { className: "wbrs-inline" },
            h("button", { type: "button", className: "wb-btn", onClick: function () { setDialog("import"); } }, "导入资源"),
            h("button", { type: "button", className: "wb-btn ghost", onClick: function () { setDialog("mkdir"); } }, "新建目录"),
          ),
    );
  } else if (viewMode === "grid") {
    body = h(
      "div",
      { className: "wbrs-grid" },
      items.map(function (item) {
        var tileProps = {
          key: item.id,
          className: "wbrs-tile" + (state.selected[item.id] ? " sel" : ""),
          onClick: function (e) {
            clickItem(item, e);
          },
          onDoubleClick: function () {
            if (!selectionMode) open(item);
          },
          onContextMenu: function (e) {
            openMenu(e, item);
          },
          title: item.name,
        };
        if (selectionMode) {
          tileProps.role = "button";
          tileProps.tabIndex = 0;
          tileProps.onKeyDown = function (e) {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              store.toggle(item.id);
            }
          };
        } else {
          tileProps.type = "button";
        }
        return h(
          selectionMode ? "div" : "button",
          tileProps,
          selectionMode
            ? h("input", {
                type: "checkbox",
                className: "wbrs-check",
                checked: !!state.selected[item.id],
                "aria-label": "选择 " + item.name,
                onClick: function (e) {
                  e.stopPropagation();
                },
                onChange: function () {
                  store.toggle(item.id);
                },
              })
            : null,
          h("span", { className: "wbrs-ico" + (item.kind === "dir" ? " dir" : "") }, h(Icon, { name: iconOf(item), size: 34 })),
          h("span", { className: "wbrs-tile-name" }, item.name),
          h("span", { className: "wbrs-tile-meta" }, item.kind === "dir" ? "目录" : fmt.bytes(item.size)),
          badgeOf(item) ? h("span", { className: "wb-badge wbrs-badge" }, badgeOf(item).text) : null,
        );
      }),
    );
  } else {
    body = h(
      "div",
      { className: "wbrs-list", role: "list" },
      h(
        "div",
        { className: "wbrs-row-head" },
        h(
          "button",
          {
            type: "button",
            className: "wbrs-sort" + (sort.key === "name" ? " sorted" : ""),
            onClick: function () {
              setSort({ key: "name", dir: sort.key === "name" && sort.dir === "asc" ? "desc" : "asc" });
            },
          },
          "名称",
        ),
        h("span", { className: "wbrs-c-size" }, "本机"),
        h(
          "button",
          {
            type: "button",
            className: "wbrs-sort wbrs-c-size" + (sort.key === "size" ? " sorted" : ""),
            onClick: function () {
              setSort({ key: "size", dir: sort.key === "size" && sort.dir === "asc" ? "desc" : "asc" });
            },
          },
          "大小",
        ),
        h(
          "button",
          {
            type: "button",
            className: "wbrs-sort wbrs-c-time" + (sort.key === "updated" ? " sorted" : ""),
            onClick: function () {
              setSort({ key: "updated", dir: sort.key === "updated" && sort.dir === "asc" ? "desc" : "asc" });
            },
          },
          "修改时间",
        ),
      ),
      items.map(function (item) {
        return h(
          "div",
          {
            key: item.id,
            role: "listitem",
            tabIndex: 0,
            className: "wbrs-row" + (state.selected[item.id] ? " sel" : ""),
            onClick: function (e) {
              clickItem(item, e);
            },
            onDoubleClick: function () {
              if (!selectionMode) open(item);
            },
            onContextMenu: function (e) {
              openMenu(e, item);
            },
            onKeyDown: function (e) {
              if (e.key === "Enter" && !selectionMode) open(item);
            },
          },
          h(
            "span",
            { className: "wbrs-name" },
            selectionMode
              ? h("input", {
                  type: "checkbox",
                  className: "wbrs-check",
                  checked: !!state.selected[item.id],
                  "aria-label": "选择 " + item.name,
                  onClick: function (e) {
                    e.stopPropagation();
                  },
                  onChange: function () {
                    store.toggle(item.id);
                  },
                })
              : null,
            h("span", { className: "wbrs-ico" + (item.kind === "dir" ? " dir" : "") }, h(Icon, { name: iconOf(item), size: 17 })),
            h("span", { className: "wbrs-text" }, item.name),
            item.note ? h("span", { className: "wbrs-sub" }, item.note) : null,
          ),
          h("span", { className: "wbrs-c-size" }, h(Pill, { badge: badgeOf(item) })),
          h("span", { className: "wbrs-dim wbrs-c-size" }, item.kind === "dir" ? "—" : fmt.bytes(item.size)),
          h("span", { className: "wbrs-dim wbrs-c-time" }, when(item.updatedAt)),
        );
      }),
    );
  }

  return h(
    "div",
    { className: "wbrs-main", onContextMenu: function (e) { e.preventDefault(); openMenu(e, null); } },
    h(
      "div",
      { className: "wbrs-toolbar" },
      h(
        "button",
        { type: "button", className: "wbrs-icon-btn", onClick: goUp, disabled: !state.trail.length, "aria-label": "返回上一级", title: "返回上一级" },
        h(Icon, { name: "chevron-left", size: 16 }),
      ),
      h(
        "div",
        { className: "wbrs-crumbs", "aria-label": "当前目录" },
        h(
          "button",
          { type: "button", className: "wbrs-crumb" + (state.trail.length ? "" : " is-cur"), onClick: function () { store.loadTree("0", []); } },
          "库根",
        ),
        state.trail.map(function (node, i) {
          var last = i === state.trail.length - 1;
          return h(
            "span",
            { key: node.id, className: "wbrs-inline" },
            h("span", { className: "wbrs-sep" }, "›"),
            h(
              "button",
              {
                type: "button",
                className: "wbrs-crumb" + (last ? " is-cur" : ""),
                onClick: function () {
                  store.loadTree(node.id, state.trail.slice(0, i + 1));
                },
              },
              node.name,
            ),
          );
        }),
      ),
      h("span", { className: "wbrs-grow" }),
      h("input", {
        className: "wb-input wbrs-search",
        placeholder: "搜索名字或备注",
        value: state.query,
        "aria-label": "搜索资源",
        onChange: function (e) {
          store.setState(function (s) {
            return Object.assign({}, s, { query: e.target.value });
          });
          store.search(e.target.value);
        },
      }),
      h(
        "span",
        { className: "wbrs-seg", role: "group", "aria-label": "视图" },
        h(
          "button",
          { type: "button", className: viewMode === "list" ? "on" : "", onClick: function () { changeView("list"); }, title: "列表", "aria-pressed": viewMode === "list" },
          h(Icon, { name: "list", size: 16 }),
        ),
        h(
          "button",
          { type: "button", className: viewMode === "grid" ? "on" : "", onClick: function () { changeView("grid"); }, title: "网格", "aria-pressed": viewMode === "grid" },
          h(Icon, { name: "grid", size: 16 }),
        ),
      ),
      h("button", { type: "button", className: "wb-btn", onClick: function () { setDialog("import"); } }, "导入"),
      h(
        "button",
        {
          type: "button",
          className: "wb-btn " + (selectionMode ? "wbrs-sel-toggle on" : "wbrs-sel-toggle ghost"),
          "aria-pressed": selectionMode,
          onClick: toggleSelectionMode,
        },
        h(Icon, { name: "select", size: 13 }),
        selectionMode ? "退出选择" : "选择",
      ),
      h("button", { type: "button", className: "wb-btn ghost", onClick: function () { setDialog("mkdir"); } }, "新建目录"),
      h("button", { type: "button", className: "wb-btn ghost", onClick: function () { setShowSettings(true); } }, "设置"),
    ),
    state.error ? h("div", { className: "wb-err" }, state.error) : null,
    body,
    selectionMode && selected.length
      ? h(
          "div",
          { className: "wbrs-selbar", role: "toolbar", "aria-label": "选择操作" },
          h("b", null, "已选 " + selected.length + " 项"),
          h("span", { className: "wbrs-grow" }),
          h("button", { type: "button", className: "wb-btn ghost", onClick: store.clearSelection }, "清空"),
        )
      : null,
    h(
      "div",
      { className: "wbrs-status" },
      h("span", null, state.items.length + " 项"),
      selected.length ? h("span", null, "已选 " + selected.length + " 项") : null,
      h("span", { className: "wbrs-grow" }),
      h("span", null, info ? "本机 " + fmt.bytes(info.usedBytes) + " / " + fmt.bytes(info.quotaBytes) : ""),
    ),
    menu
      ? h(
          "div",
          { className: "wbrs-menu", style: { left: menu.x + "px", top: menu.y + "px" }, role: "menu", onClick: function (e) { e.stopPropagation(); setMenu(null); } },
          !selected.length
            ? h("div", { className: "wbrs-menu-hint" }, "没有选中项")
            : h(
                React.Fragment,
                null,
                h(
                  "button",
                  {
                    type: "button",
                    className: "wbrs-menu-item",
                    onClick: function () {
                      var one = selectedItems[0];
                      if (one) open(one);
                    },
                  },
                  "打开",
                ),
                selectedItems.length === 1 && selectedItems[0].kind === "file"
                  ? h(
                      "button",
                      {
                        type: "button",
                        className: "wbrs-menu-item",
                        onClick: function () {
                          openWithDialog(selectedItems[0]);
                        },
                      },
                      "打开方式…",
                    )
                  : null,
                h(
                  "button",
                  {
                    type: "button",
                    className: "wbrs-menu-item",
                    onClick: function () {
                      setDialog({
                        rename: { id: selected[0], name: (selectedItems[0] || {}).name || "" },
                      });
                    },
                  },
                  "改名",
                ),
                h("button", { type: "button", className: "wbrs-menu-item", onClick: function () { setDialog({ move: { ids: selected } }); } }, "移动到…"),
                h(
                  "button",
                  {
                    type: "button",
                    className: "wbrs-menu-item",
                    onClick: function () {
                      queueSelected("toLocal");
                    },
                  },
                  "同步到本机",
                ),
                h(
                  "button",
                  {
                    type: "button",
                    className: "wbrs-menu-item",
                    onClick: function () {
                      queueSelected("toCloud");
                    },
                  },
                  "上传到云端",
                ),
                h("div", { className: "wbrs-menu-sep" }),
                h(
                  "button",
                  {
                    type: "button",
                    className: "wbrs-menu-item danger",
                    onClick: function () { setDialog({ del: { ids: selected, label: selected.length === 1 ? "选中项" : selected.length + " 项" } }); },
                  },
                  "删除",
                ),
              ),
        )
      : null,
    dialogNode,
    downloadTarget
      ? h(dialogs.ConfirmDialog, {
          api: props.api,
          title: "下载文件",
          message: "「" + downloadTarget.name + "」还没有下载到本机，是否现在下载？",
          confirmText: "下载",
          danger: false,
          action: "resources.cloud",
          args: { action: "toLocal", ids: [downloadTarget.id] },
          onClose: function () {
            setDownloadTarget(null);
          },
          onDone: function (r) {
            store.setMessage("已加入下载队列" + (r && r.queued ? "（" + r.queued + "）" : "") + "，完成后可打开");
          },
        })
      : null,
    openWith
      ? h(OpenWith.OpenWithDialog, {
          item: openWith,
          apps: openApps.apps,
          loading: openApps.loading,
          error: openApps.error,
          currentDefault: openApps.default,
          onReload: function () {
            loadOpenApps(openWith, "");
          },
          onOpen: function (appId, remember) {
            return invokeOpen(openWith, appId, remember);
          },
          onClearDefault: function () {
            var ext = OpenWith.normExt(openWith.ext);
            return store.call("resources.setOpenPref", { ext: ext, appId: "" }).then(function (r) {
              setOpenOpts(function (old) {
                var prefs = Object.assign({}, old.prefs);
                delete prefs[ext];
                return Object.assign({}, old, { prefs: prefs });
              });
              setOpenApps(function (old) {
                return Object.assign({}, old, { default: null });
              });
              store.setMessage("已清除" + (ext ? " ." + ext : "无扩展名") + " 的默认打开应用");
              return r;
            });
          },
          onClose: function () {
            setOpenWith(null);
          },
        })
      : null,
    showSettings
      ? h(dialogs.SettingsDialog, {
          api: props.api,
          lang: props.lang,
          onClose: function () {
            setShowSettings(false);
            loadAutoDownload();
          },
          onDone: function () {
            store.loadStore();
            loadAutoDownload();
          },
        })
      : null,
    state.message ? h("div", { className: "wb-toast", role: "status" }, state.message) : null,
  );
}

module.exports = { FilesView: FilesView, Wide: FilesView };
