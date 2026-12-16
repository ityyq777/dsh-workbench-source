"use strict";
/**
 * 资源页控制器：把「动作逻辑」从宽档视图里抽出来，供窄档（narrow.cjs）与紧凑档（compact.cjs）共用。
 *
 * 为什么要有这一层：两档只差「一屏里放多少东西」，打开方式、未下载文件的询问、批量入队、
 * 改名/移动/删除这些动作必须完全一致；各写一份，迟早出现「窄档能改名、紧凑档只能打开」的割裂。
 * 宽档 wide.cjs 暂不动（它自带一份等价实现），本文件只服务新两壳。
 *
 * `useFiles(api, props)` 的返回契约（props 只用到 api 与 lang，其余形态由壳自己决定）：
 *
 *   store             ./store.cjs 的 useStore 返回值：{state,setState,call,loadStore,loadTree,
 *                     search,open,toggle,clearSelection,selectedIds,run,setMessage,setError}
 *   state             store.state：{loading,store,parentId,trail,items,total,query,selected,
 *                     transfers,message,error}
 *   selectedIds       string[]，当前选中的条目 id
 *   selectedItems     当前目录里命中的选中条目（已排序）
 *   dialog            当前对话框：null | "import" | "mkdir" | "settings"
 *                     | {rename:{id,name}} | {move:{ids}} | {del:{ids,label}}
 *   setDialog         (value) => void
 *   openWith          「打开方式」对话框的目标条目（null 表示不显示）
 *   openWithApps      {loading,apps,error,default}
 *   downloadTarget    待确认下载的条目（null 表示不显示）
 *   setDownloadTarget (item|null) => void
 *   autoDownload      boolean，配置项 ui.autoDownloadOnOpen
 *   itemActions       {open, openWithDialog, requestDownload, syncOne, cloudOne,
 *                      queueSelected, selectOnly, toggle, goUp, goInto, refresh, reloadStore}
 *   dialogNodes()     按当前 dialog/downloadTarget/openWith 生成对话框节点数组，壳直接铺进根节点
 *                     （不调用它就不显示任何对话框，宽档的对话框实现原样复用）
 *   helpers           {badgeOf, iconOf, when, sortItems, quotaText, prefOf}
 *
 * 模块另导出 SearchPanel（底面板里的搜索框 + 结果列表）与 badgeOf/iconOf/when/sortItems/
 * quotaText，供壳在行渲染与顶栏副标题里复用。动作只调 resources.* action，不碰数据表。
 */
var React = require("react");
var storeMod = require("./store.cjs");
var fmt = require("./format.cjs");
var OpenWith = require("./openwith.cjs");
var dialogs = require("./dialogs.cjs");

/** 徽标：目录不标；文件按本机/云端/损坏/缺失区分（窄档用「本机」「云端」两个词的短文案）。 */
function badgeOf(item) {
  if (!item || item.kind === "dir") return null;
  if (item.blobState === "local") return { tone: "ok", text: "本机" };
  if (item.blobState === "corrupt") return { tone: "bad", text: "损坏" };
  if (item.blobState === "missing") return { tone: "warn", text: "缺失" };
  if (item.blobState === "remote") return { tone: "", text: "云端" };
  return { tone: "", text: "仅元数据" };
}

function iconOf(item) {
  if (!item) return "file";
  return item.kind === "dir" ? "folder" : fmt.iconOf(item.ext);
}

function when(ts) {
  if (!ts) return "";
  var d = new Date(Number(ts));
  if (isNaN(d.getTime())) return "";
  var pad = function (n) {
    return n < 10 ? "0" + n : String(n);
  };
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
}

/** 目录优先，其次是 sort.key（name/size/updated）；窄档不暴露排序 UI，只用默认值。 */
function sortItems(items, sort) {
  var spec = sort || { key: "name", dir: "asc" };
  var key = spec.key;
  var dir = spec.dir === "desc" ? -1 : 1;
  var list = (items || []).slice();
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

/** 顶栏副标题：`12 项 · 本机 72 B / 10 GB`（没有库信息时只给项数，没数据就空串）。 */
function quotaText(info, total) {
  var parts = [];
  if (Number(total) > 0) parts.push(Number(total) + " 项");
  if (info) {
    var used = fmt.bytes(info.usedBytes || 0);
    var quota = Number(info.quotaBytes) > 0 ? fmt.bytes(info.quotaBytes) : "";
    parts.push("本机 " + used + (quota ? " / " + quota : ""));
  }
  return parts.join(" · ");
}

/** 底面板里的搜索：自己取数、自己存结果，不打断主平面里的目录浏览状态。 */
function SearchPanel(props) {
  var rt = props.React || React;
  // h / React 从壳里传进来：宿主的两档壳都从 props 拿同一份 React，
  // 静态渲染测试用的是脚本垫片，模块顶部再 require 一份真实 react 会拿到另一套 hooks。
  var h = props.h || rt.createElement;
  var api = props.api;
  var queryState = rt.useState("");
  var query = queryState[0];
  var setQuery = queryState[1];
  var resultState = rt.useState({ loading: false, items: [], total: 0, error: null });
  var result = resultState[0];
  var setResult = resultState[1];
  var seqRef = rt.useRef ? rt.useRef(0) : { current: 0 };

  function run(value) {
    var text = String(value || "");
    setQuery(text);
    var id = (seqRef.current || 0) + 1;
    seqRef.current = id;
    if (!text.trim()) {
      setResult({ loading: false, items: [], total: 0, error: null });
      return;
    }
    setResult({ loading: true, items: [], total: 0, error: null });
    api
      .call("resources.list", { q: text, size: 100 })
      .then(function (r) {
        // 逐字输入会连发多次请求，只认最后一次的结果，避免慢请求盖掉新关键词。
        if (seqRef.current !== id) return;
        setResult({ loading: false, items: (r && r.items) || [], total: (r && r.total) || 0, error: null });
      })
      .catch(function (e) {
        if (seqRef.current !== id) return;
        setResult({ loading: false, items: [], total: 0, error: (e && e.message) || "搜索失败" });
      });
  }

  // 三态骨架复用共享 StatePanel（宿主已全局注入它的样式，这里只取组件）。
  var SPPanel = require("../../../../addons/lib/state-panel.cjs").StatePanel;
  var body;
  if (result.error) body = h(SPPanel, { h: h, React: rt, kind: "error", title: "搜索失败", description: String(result.error).slice(0, 40) });
  else if (result.loading) body = h(SPPanel, { h: h, React: rt, kind: "skeleton" });
  else if (!query.trim()) body = h("p", { className: "wbrs-result-meta" }, "输入名称或扩展名，回车即搜。");
  else if (!result.items.length) body = h(SPPanel, { h: h, React: rt, kind: "empty", title: "没有匹配项", description: "换个关键词，或清空后重搜。" });
  else
    body = h(
      "ul",
      { className: "wbrs-search-list", role: "list" },
      result.items.map(function (item, index) {
        var badge = badgeOf(item);
        var meta = [item.kind === "dir" ? "目录" : fmt.bytes(item.size)];
        var stamp = when(item.updatedAt);
        if (stamp) meta.push(stamp);
        return h(
          "li",
          { key: item.id || index, role: "listitem" },
          h(
            "button",
            {
              type: "button",
              className: "wbrs-result",
              "aria-label": "打开 " + String(item.name || ""),
              onClick: function () {
                if (typeof props.onPick === "function") props.onPick(item);
              },
            },
            h("span", { className: "wbrs-result-name" }, String(item.name || "未命名")),
            h(
              "span",
              { className: "wbrs-result-meta" },
              meta.join(" · ") + (badge ? " · " + badge.text : ""),
            ),
          ),
        );
      }),
    );

  return h("div", { className: "wbrs-search" }, [
    h("input", {
      key: "input",
      className: "wbrs-search-input",
      type: "search",
      inputMode: "search",
      autoFocus: true,
      placeholder: "搜索名称或扩展名",
      "aria-label": "搜索资源",
      value: query,
      onChange: function (event) {
        run(event && event.target ? event.target.value : "");
      },
    }),
    h("div", { key: "body", className: "wbrs-search-body" }, body),
  ]);
}

function useFiles(api, props) {
  var React = (props && props.React) || require("react");
  var h = (props && props.h) || React.createElement;
  var store = storeMod.useStore(api);
  var state = store.state;

  var dialogState = React.useState(null);
  var dialog = dialogState[0];
  var setDialog = dialogState[1];

  var openWithState = React.useState(null);
  var openWith = openWithState[0];
  var setOpenWith = openWithState[1];

  var openOptsState = React.useState({ prefs: {} });
  var openOpts = openOptsState[0];
  var setOpenOpts = openOptsState[1];

  var openAppsState = React.useState({ loading: false, apps: [], error: "", default: null });
  var openApps = openAppsState[0];
  var setOpenApps = openAppsState[1];

  var autoState = React.useState(false);
  var autoDownload = autoState[0];
  var setAutoDownload = autoState[1];

  var targetState = React.useState(null);
  var downloadTarget = targetState[0];
  var setDownloadTarget = targetState[1];

  // 首屏：库状态 + 根目录 + 自动下载开关 + 各扩展名的默认打开方式。
  React.useEffect(function () {
    store
      .loadStore()
      .then(function (info) {
        if (info && info.state === "ready") store.loadTree("0", []);
      })
      .catch(function (e) { store.setError((e && e.message) || "读取对象库失败"); });
    loadAutoDownload();
    store
      .call("resources.openOptions", {})
      .then(function (r) {
        setOpenOpts({ prefs: (r && r.prefs) || {} });
      })
      // 读不到默认打开方式时退回到「每次都问」，由打开方式对话框再提示。
      .catch(function () {});
  }, []);

  function refresh() {
    return store.loadTree(state.parentId, state.trail);
  }

  function loadAutoDownload() {
    return store
      .call("wb.configGet", {})
      .then(function (r) {
        setAutoDownload(!!(r && r.values && r.values["ui.autoDownloadOnOpen"]));
      })
      // 配置读不到时按 false 处理：未下载的文件先问一句，不静默占流量。
      .catch(function () {});
  }

  /** 重新检测对象库；就绪后回到库根，避免停在一个已经不存在的目录上。 */
  function reloadStore() {
    return store.loadStore().then(function (info) {
      if (info && info.state === "ready") return store.loadTree("0", []);
      return info;
    });
  }

  function goUp() {
    if (!state.trail.length) return;
    var trail = state.trail.slice(0, -1);
    return store.loadTree(trail.length ? trail[trail.length - 1].id : "0", trail);
  }

  function prefOf(item) {
    if (!item) return null;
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

  // 宿主 action 把业务错误码拼在 message 开头（如 "need_app：…"），这里统一取回码值。
  function openErrorCode(e) {
    if (!e) return "";
    if (e.code) return String(e.code);
    var m = /^([a-z][a-z0-9_]*)[：:]/.exec(String(e.message || ""));
    return m ? m[1] : "";
  }

  function open(item) {
    if (!item) return Promise.resolve();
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
        setOpenApps(function (old) { return Object.assign({}, old, { loading: false, error: (e && e.message) || "读取系统应用失败" }); });
      });
  }

  function openWithDialog(item, errorHint) {
    if (!item || item.kind !== "file") return open(item);
    if (item.blobState !== "local") return requestDownload(item);
    setOpenWith(item);
    return loadOpenApps(item, errorHint || "");
  }

  function syncOne(item) {
    return cloudOne(item, "toLocal");
  }

  /** 单条入队：action 为 toLocal（下载）或 toCloud（上传）。 */
  function cloudOne(item, action) {
    if (!item) return Promise.resolve();
    return store
      .call("resources.cloud", { action: action, ids: [item.id] })
      .then(function (r) {
        store.setMessage(
          (action === "toCloud" ? "已排队上传 " : "已加入下载队列") + (r && r.queued ? "（" + r.queued + "）" : "") + (action === "toCloud" ? "" : "，完成后可打开"),
        );
        return r;
      })
      .catch(function (e) { store.setError((e && e.message) || "操作失败"); });
  }

  // 未下载到本机的文件：配置开启时直接入队；默认关闭，先弹窗问一句（不静默吃流量）。
  function requestDownload(item) {
    if (!item) return Promise.resolve();
    if (autoDownload) return syncOne(item);
    setDownloadTarget(item);
    return Promise.resolve();
  }

  function queueSelected(action) {
    if (!store.selectedIds.length) return Promise.resolve();
    return store
      .call("resources.cloud", { action: action, ids: store.selectedIds })
      .then(function (r) {
        store.setMessage((action === "toLocal" ? "已排队下载 " : "已排队上传 ") + (r.queued || 0) + " 个");
        store.clearSelection();
        return r;
      })
      .catch(function (e) { store.setError((e && e.message) || "操作失败"); });
  }

  function selectOnly(item, additive) {
    if (!item) return;
    if (additive) return store.toggle(item.id);
    store.setState(function (s) {
      var next = {};
      next[item.id] = true;
      return Object.assign({}, s, { selected: next });
    });
    return undefined;
  }

  function goInto(item) {
    if (!item) return Promise.resolve();
    return item.kind === "dir" ? store.open(item) : open(item);
  }

  var selectedIds = store.selectedIds;
  var selectedItems = sortItems(state.items, { key: "name", dir: "asc" }).filter(function (item) {
    return state.selected[item.id];
  });

  function dialogNodes() {
    var nodes = [];
    var lang = (props && props.lang) || "zh";
    if (dialog === "import")
      nodes.push(
        h(dialogs.ImportDialog, {
          key: "import",
          api: api,
          targetDirId: state.parentId,
          targetLabel: state.trail.length ? state.trail[state.trail.length - 1].name : "库根",
          onClose: function () {
            setDialog(null);
          },
          onDone: refresh,
        }),
      );
    if (dialog === "mkdir")
      nodes.push(
        h(dialogs.NameDialog, {
          key: "mkdir",
          api: api,
          mode: "mkdir",
          parentId: state.parentId,
          onClose: function () {
            setDialog(null);
          },
          onDone: refresh,
        }),
      );
    if (dialog && dialog.rename)
      nodes.push(
        h(dialogs.NameDialog, {
          key: "rename",
          api: api,
          mode: "rename",
          id: dialog.rename.id,
          initial: dialog.rename.name,
          onClose: function () {
            setDialog(null);
          },
          onDone: refresh,
        }),
      );
    if (dialog && dialog.move)
      nodes.push(
        h(dialogs.MoveDialog, {
          key: "move",
          api: api,
          ids: dialog.move.ids,
          onClose: function () {
            setDialog(null);
          },
          onDone: refresh,
        }),
      );
    if (dialog && dialog.del)
      nodes.push(
        h(dialogs.ConfirmDialog, {
          key: "del",
          api: api,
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
        }),
      );
    if (dialog === "settings")
      nodes.push(
        h(dialogs.SettingsDialog, {
          key: "settings",
          api: api,
          lang: lang,
          onClose: function () {
            setDialog(null);
            loadAutoDownload();
          },
          onDone: function () {
            store.loadStore();
            loadAutoDownload();
          },
        }),
      );
    if (downloadTarget)
      nodes.push(
        h(dialogs.ConfirmDialog, {
          key: "download",
          api: api,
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
        }),
      );
    if (openWith)
      nodes.push(
        h(OpenWith.OpenWithDialog, {
          key: "openwith",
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
        }),
      );
    return nodes;
  }

  return {
    store: store,
    state: state,
    selectedIds: selectedIds,
    selectedItems: selectedItems,
    dialog: dialog,
    setDialog: setDialog,
    openWith: openWith,
    openWithApps: openApps,
    downloadTarget: downloadTarget,
    setDownloadTarget: setDownloadTarget,
    autoDownload: autoDownload,
    itemActions: {
      open: open,
      openWithDialog: openWithDialog,
      requestDownload: requestDownload,
      syncOne: syncOne,
      cloudOne: cloudOne,
      queueSelected: queueSelected,
      selectOnly: selectOnly,
      toggle: store.toggle,
      goUp: goUp,
      goInto: goInto,
      refresh: refresh,
      reloadStore: reloadStore,
    },
    dialogNodes: dialogNodes,
    helpers: {
      badgeOf: badgeOf,
      iconOf: iconOf,
      when: when,
      sortItems: sortItems,
      quotaText: quotaText,
      prefOf: prefOf,
    },
  };
}

module.exports = {
  useFiles: useFiles,
  SearchPanel: SearchPanel,
  badgeOf: badgeOf,
  iconOf: iconOf,
  when: when,
  sortItems: sortItems,
  quotaText: quotaText,
};
