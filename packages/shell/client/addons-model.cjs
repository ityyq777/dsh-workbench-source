"use strict";
/**
 * 插件页的状态容器。
 *
 * 为什么单独一层：窄/紧凑/pad 三档壳的结构不同但数据与动作完全一样，状态必须放在壳之上，
 * 否则切档会重复发请求、每档还要各写一遍 action 调用。宽档（原表格）也改用它，保证
 * 「检查更新 / 升级 / 重试迁移 / 导出本域库」只有一个实现。
 *
 * 关于启停：宿主目前只提供 host.addons.list / versions / checkUpdates / install /
 * retryMigration，**没有 enable / disable**。因此这里刻意不提供 toggle 动作——
 * 卡片上的开关只读（禁用并写明原因），等后端补 action 后再接，不伪造本地状态。
 */
var common = require("../../addons/lib/client-common.cjs")("wb");
var pickTitle = require("./title-text.cjs").pickTitle;
var PM = require("../../addons/lib/panel-host.cjs");

var call = common.call;
var errText = common.errText;

/** 复制文本：用 navigator.clipboard，失败时由调用方退回「把命令显示出来」。 */
function copyText(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
  } catch (e) { /* 落回下方 */ }
  return Promise.reject(new Error("clipboard unavailable"));
}

/** 导出本域库：下载整库快照；迁移失败时至少先把数据拿出去。 */
function downloadDomainDb(id) {
  return fetch("/workbench/api/backup/domain-db?domain=" + encodeURIComponent(id))
    .then(function (r) {
      if (!r.ok) return r.json().then(function (j) { throw new Error((j && j.error) || ("HTTP " + r.status)); });
      var name = id + ".db";
      var hit = /filename="([^"]+)"/.exec(r.headers.get("content-disposition") || "");
      if (hit) name = hit[1];
      return r.blob().then(function (blob) {
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      });
    });
}

/** 行状态里算「有没有在忙」，供按钮禁用与文案切换共用。 */
function isBusy(live) {
  return live.busy === "checking" || live.busy === "installing" || live.busy === "migrating" || live.busy === "exporting";
}

/** 一行是否处于「迁移/加载失败」态：这类行优先给「重试 / 导出本域库」。 */
function isFailed(row) {
  return Boolean(row.error) || Boolean(row.migration && row.migration.ok === false);
}

/**
 * 行级文案与 tone 的合成口径（宽档表格与窄档卡片共用，避免两处判断走偏）。
 * 返回 {text, tone, detail}，text 为空时由调用方显示占位。
 */
function statusOf(row, live, t) {
  var failed = isFailed(row);
  var failText = row.error || (row.migration && row.migration.error) || "";
  var text = live.text || (failed ? t("migration_failed") + "：" + failText : (row.local ? t("plugins_local") : ""));
  var tone = live.tone || (failed ? "error" : (row.local ? "muted" : ""));
  return { text: text, tone: tone, detail: live.detail || failText || "" };
}

function useAddonsModel(deps) {
  var React = deps.React;
  var api = deps.api;
  var t = deps.t;
  var lang = deps.lang || "zh";

  var snapS = React.useState({ loading: true, error: "", data: null });
  var snap = snapS[0], setSnap = snapS[1];
  var rowS = React.useState({});
  var rows = rowS[0], setRows = rowS[1];
  var noticeS = React.useState({ kind: "info", text: "" });
  var notice = noticeS[0], setNotice = noticeS[1];
  // 搜索与筛选是「状态」，放在壳之上：切档不丢，也不必让每档各存一份。
  var queryS = React.useState("");
  var query = queryS[0], setQuery = queryS[1];
  var filterS = React.useState("all");
  var filter = filterS[0], setFilter = filterS[1];
  // 详情与筛选面板共用同一个面板栈：两档壳都通过 store 打开，渲染交给 PanelHost。
  var storeRef = React.useRef(null);
  if (!storeRef.current) storeRef.current = PM.createStore();

  function load() {
    setSnap({ loading: true, error: "", data: null });
    call(api, "host.addons.list", {})
      .then(function (data) { setSnap({ loading: false, error: "", data: data }); })
      .catch(function (e) { setSnap({ loading: false, error: errText(e), data: null }); });
  }
  React.useEffect(function () { load(); }, []);

  function setRow(id, patch) {
    setRows(function (prev) {
      var next = Object.assign({}, prev);
      next[id] = Object.assign({}, prev[id] || {}, patch);
      return next;
    });
  }

  function checkOne(row) {
    setRow(row.id, { busy: "checking", text: "", tone: "" });
    call(api, "host.addons.versions", { id: row.id })
      .then(function (data) {
        if (data && data.status === "listed" && data.versions && data.versions.length) {
          var versions = data.versions.map(function (item) { return String(item.version); });
          var latest = versions[0];
          // 本地开发版本可能还没发布：把已装版本补进列表，下拉里显示的才是真实在跑的版本。
          if (row.installed && versions.indexOf(row.installed) < 0) versions = [row.installed].concat(versions);
          setRow(row.id, {
            busy: "",
            latest: latest,
            canSwitch: data.canSwitch !== false,
            versions: versions,
            pick: versions.indexOf(row.installed || "") >= 0 ? row.installed : latest,
            // 「有没有新版」由服务端比过版本号（data.newer）：本地开发包可能比 registry 上的新。
            text: data.newer ? t("plugins_newer") + " " + latest : t("plugins_latest"),
            tone: data.newer ? "warn" : "ok",
          });
        } else if (data && data.status === "listed") {
          setRow(row.id, { busy: "", latest: "", text: t("plugins_latest"), tone: "ok" });
        } else {
          setRow(row.id, {
            busy: "",
            text: (data && (data.problemText || data.reason || data.problem)) || t("plugins_failed"),
            detail: (data && data.reason) || "",
            tone: "muted",
          });
        }
      })
      .catch(function (e) { setRow(row.id, { busy: "", text: errText(e), tone: "error" }); });
  }

  /** 重试迁移失败的域：宿主重跑 setup，成功后重新读列表；失败原因写回该行（不弹窗）。 */
  function retryMigrationOne(row) {
    setRow(row.id, { busy: "migrating", text: "", tone: "" });
    call(api, "host.addons.retryMigration", { id: row.id })
      .then(function (data) {
        if (data && data.ok) {
          setNotice({ kind: "ok", text: pickTitle(row.title, lang) + "：" + t("migration_retry_ok") });
          load();
        } else {
          var text = (data && data.error) || t("migration_retry_failed");
          setRow(row.id, { busy: "", text: text, tone: "error" });
          setNotice({ kind: "error", text: pickTitle(row.title, lang) + "：" + text });
        }
      })
      .catch(function (e) {
        setRow(row.id, { busy: "", text: errText(e), tone: "error" });
        setNotice({ kind: "error", text: pickTitle(row.title, lang) + "：" + errText(e) });
      });
  }

  function exportDomainOne(row) {
    setRow(row.id, { busy: "exporting" });
    downloadDomainDb(row.id)
      .then(function () { setRow(row.id, { busy: "" }); })
      .catch(function (e) {
        setRow(row.id, { busy: "" });
        setNotice({ kind: "error", text: t("migration_export_failed") + "：" + errText(e) });
      });
  }

  /** 升级：失败必须回滚行内状态并留红字，不能只弹一个全局提示。 */
  function installOne(row, version) {
    setRow(row.id, { busy: "installing", text: "", tone: "" });
    call(api, "host.addons.install", version ? { id: row.id, version: version } : { id: row.id })
      .then(function (data) {
        var text = (data && data.nextStep) || t("plugins_failed");
        var tone = data && data.restartRequired ? "warn" : data && data.changed ? "ok" : "error";
        setRow(row.id, { busy: "", text: text, tone: tone, latest: "" });
        setNotice({ kind: tone, text: pickTitle(row.title, lang) + "：" + text });
        call(api, "host.addons.list", {})
          .then(function (fresh) { setSnap({ loading: false, error: "", data: fresh }); })
          .catch(function () { /* 列表刷新失败不影响这次的安装结论 */ });
      })
      .catch(function (e) {
        setRow(row.id, { busy: "", text: errText(e), tone: "error" });
        setNotice({ kind: "error", text: pickTitle(row.title, lang) + "：" + errText(e) });
      });
  }

  function checkAll() {
    setNotice({ kind: "info", text: t("plugins_checking") });
    call(api, "host.addons.checkUpdates", {})
      .then(function (data) {
        var patch = {};
        var seen = {};
        var updates = (data && data.updates) || [];
        var problems = (data && data.problems) || [];
        updates.forEach(function (item) {
          seen[item.id] = true;
          patch[item.id] = { busy: "", latest: item.latest, text: t("plugins_newer") + " " + item.latest, tone: "warn" };
        });
        problems.forEach(function (item) {
          seen[item.id] = true;
          patch[item.id] = { busy: "", latest: "", text: item.problemText || item.problem || t("plugins_failed"), detail: item.detail || "", tone: "muted" };
        });
        ((data && data.addons) || []).forEach(function (row) {
          if (seen[row.id] || !row.update) return;
          patch[row.id] = { busy: "", latest: "", text: t("plugins_latest"), tone: "ok" };
        });
        if (Object.keys(patch).length) setRows(function (prev) { return Object.assign({}, prev, patch); });
        if (!data || !data.supported) {
          setNotice({ kind: "warn", text: (data && data.note) || t("plugins_manual") });
          return;
        }
        setNotice({
          kind: updates.length ? "warn" : "ok",
          text: updates.length ? t("plugins_updates_found") + " " + updates.length : t("plugins_latest"),
        });
      })
      .catch(function (e) { setNotice({ kind: "error", text: errText(e) }); });
  }

  var list = (snap.data && snap.data.addons) || [];
  var supported = !!(snap.data && snap.data.supported);
  var updatable = list.filter(function (row) { return row.update && supported && !row.local; }).length;
  var counts = {
    all: list.length,
    updates: updatable,
    problems: list.filter(isFailed).length,
  };

  // 筛选只在内存里做：列表本身不大，且筛选状态不该触发重新请求。
  function matches(row) {
    if (filter === "updates" && !(row.update && supported && !row.local)) return false;
    if (filter === "problems" && !isFailed(row)) return false;
    var q = String(query || "").trim().toLowerCase();
    if (!q) return true;
    var title = String(pickTitle(row.title, lang) || "").toLowerCase();
    return title.indexOf(q) >= 0 || String(row.id || "").toLowerCase().indexOf(q) >= 0;
  }
  var visible = list.filter(matches);

  return {
    snap: snap, rows: rows, notice: notice, noticeSet: setNotice,
    list: list, supported: supported, updatable: updatable, counts: counts,
    visible: visible, query: query, setQuery: setQuery, filter: filter, setFilter: setFilter,
    reload: load, setRow: setRow, checkOne: checkOne, retryMigrationOne: retryMigrationOne,
    exportDomainOne: exportDomainOne, installOne: installOne, checkAll: checkAll,
    copyText: copyText, store: storeRef.current,
  };
}

module.exports = {
  useAddonsModel: useAddonsModel,
  copyText: copyText,
  downloadDomainDb: downloadDomainDb,
  isBusy: isBusy,
  isFailed: isFailed,
  statusOf: statusOf,
};
