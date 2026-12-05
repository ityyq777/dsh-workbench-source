// 布尔开关走共享控件（wbctl-*），样式由 shell/client/styles.cjs 统一注入。
var SW = require("../../addons/lib/switch.cjs");
// 冲突对照：把 local_payload / server_payload 拆成字段级差异（纯函数，单独回归）。
var ConflictDiff = require("./conflict-diff.cjs");

// 管理页面组件；注入既有宿主依赖，无顶层副作用或循环依赖。
module.exports = function createSystemTabs(react, jsx, useApi) {
// 备份页单独成文件：格式选择、拖拽导入、结果回执已经把这块撑得比其它系统页大。
var BackupTab = require("./backup-tab.cjs")(react, jsx).BackupTab;
// 当前设备卡与同账号设备列表单独成文件：本机信息的字段多，塞进这里会把账号页撑爆。
var DeviceCards = require("./device-card.cjs");
// 极简模板填充：文案里的 {n} / {same} 由调用方给值，缺失时保留原样便于发现漏填。
function fill(template, values) {
  if (typeof template !== "string") return "";
  return template.replace(/\{(\w+)\}/g, function (match, key) {
    return values && values[key] !== undefined ? String(values[key]) : match;
  });
}

// 一条冲突：头部是「表 · 行 id」与来源，下面是可展开的字段级对照。
// 用户要在这三选一之前知道两边到底差在哪，所以默认收起、按钮上直接报差异条数。
function ConflictRow(props) {
  var c = props.conflict || {};
  var t = props.t;
  var diff = ConflictDiff.diffPayload(c.local_payload, c.server_payload, props.lang);
  // 默认展开：冲突页要的就是「一眼看到差在哪」，收起态只在用户主动收起或 defaultOpen:false 时生效。
  var openState = react.useState(props.defaultOpen !== false); var open = openState[0]; var setOpen = openState[1];
  var allState = react.useState(false); var showAll = allState[0]; var setShowAll = allState[1];
  var fields = showAll ? diff.fields : diff.changed;
  var summary = diff.changed.length
    ? fill(t("conflict_diff_count"), { n: diff.changed.length, same: diff.same })
    : t("conflict_same_all");
  var head = jsx.jsxs("div", { className: "wb-conflict-head", children: [
    jsx.jsxs("div", { className: "wb-conflict-main", children: [
      jsx.jsxs("div", { className: "wb-conflict-id", children: [jsx.jsx("b", { children: c.table_name || "" }), " · ", c.row_id || ""] }),
      jsx.jsxs("div", { className: "wb-conflict-meta", children: [
        jsx.jsx("span", { className: "wb-conflict-kind", children: ConflictDiff.kindLabel(c.kind, props.lang) }),
        c.resolved_at
          ? jsx.jsx("span", { className: "wb-conflict-done", children: t("conflict_auto_resolved") + " " + new Date(c.resolved_at).toLocaleString() })
          : jsx.jsx("span", { className: "wb-conflict-pending", children: t("conflict_pending") }),
        c.local_updated_at ? " · " + t("conflict_local_time") + " " + new Date(c.local_updated_at).toLocaleString() : "",
        c.server_updated_at ? " · " + t("conflict_server_time") + " " + new Date(c.server_updated_at).toLocaleString() : "",
      ] }),
    ] }),
    jsx.jsxs("div", { className: "wb-conflict-actions", children: [
      jsx.jsx("button", { className: "wb-btn ghost", onClick: function () { props.onResolve(c.id, "keep_local"); }, children: t("sync_keep_local") }),
      jsx.jsx("button", { className: "wb-btn ghost", onClick: function () { props.onResolve(c.id, "keep_server"); }, children: t("sync_keep_server") }),
      jsx.jsx("button", { className: "wb-btn ghost", onClick: function () { props.onResolve(c.id, "dismiss"); }, children: t("sync_dismiss") }),
    ] }),
  ] });
  var toggle = jsx.jsx("button", {
    type: "button",
    className: "wb-conflict-toggle",
    "aria-expanded": open ? "true" : "false",
    onClick: function () { setOpen(!open); },
    children: [
      jsx.jsx("span", { className: "wb-conflict-caret", children: open ? "▾" : "▸" }),
      jsx.jsx("span", { children: summary }),
      jsx.jsx("span", { className: "wb-conflict-toggle-hint", children: open ? t("conflict_hide_diff") : t("conflict_show_diff") }),
    ],
  });
  var body = null;
  if (open) {
    var banner = null;
    if (diff.localMissing) banner = jsx.jsx("div", { className: "wb-conflict-note", children: t("conflict_local_missing") });
    else if (diff.serverMissing) banner = jsx.jsx("div", { className: "wb-conflict-note", children: t("conflict_server_missing") });
    var table = fields.length ? jsx.jsxs("div", { className: "wb-conflict-diff", role: "table", "aria-label": t("conflict_diff_table"), children: [
      jsx.jsxs("div", { className: "wb-conflict-row wb-conflict-tr", role: "row", children: [
        jsx.jsx("span", { role: "columnheader", children: t("conflict_field") }),
        jsx.jsx("span", { role: "columnheader", children: t("conflict_local_value") }),
        jsx.jsx("span", { role: "columnheader", children: t("conflict_server_value") }),
      ] }),
      fields.map(function (field) {
        return jsx.jsxs("div", { className: "wb-conflict-row" + (field.same ? " same" : ""), role: "row", children: [
          jsx.jsx("span", { className: "wb-conflict-field", role: "cell", title: field.key, children: field.label }),
          jsx.jsx("span", { className: "wb-conflict-val" + (diff.localMissing ? " muted" : ""), role: "cell", children: field.localText }),
          jsx.jsx("span", { className: "wb-conflict-val" + (diff.serverMissing ? " muted" : ""), role: "cell", children: field.serverText }),
        ] }, field.key);
      }),
    ] }) : null;
    var foot = diff.changed.length ? null : jsx.jsx("div", { className: "wb-conflict-note", children: t("conflict_no_diff") });
    body = jsx.jsxs("div", { className: "wb-conflict-body", children: [
      banner,
      diff.changed.length === 0 && !diff.localMissing && !diff.serverMissing ? foot : null,
      table,
      diff.changed.length ? jsx.jsx("button", { type: "button", className: "wb-conflict-more", onClick: function () { setShowAll(!showAll); }, children: showAll ? t("conflict_only_changed") : fill(t("conflict_all_fields"), { n: diff.fields.length }) }) : null,
    ] });
  }
  return jsx.jsxs("div", { className: "wb-conflict" + (open ? " open" : ""), children: [head, toggle, body] }, c.id);
}

/**
 * 增/改/删三连：失败的表没有统计，显示「—」而不是 0，免得把「没数」读成「没有变化」。
 * 树表整表上传，同一组数字是「相对同步前的差异行数」，用 title 说明口径。
 */
function deltaCell(jsx, t, delta, mode) {
  var text = delta ? delta.inserted + "/" + delta.updated + "/" + delta.deleted : "—";
  var title = delta
    ? t("sync_added") + " " + delta.inserted + " · " + t("sync_updated") + " " + delta.updated + " · " + t("sync_deleted") + " " + delta.deleted
    : "";
  if (delta && mode === "tree") title = t("sync_tree_delta") + (title ? "\n" + title : "");
  return jsx.jsx("span", { className: "wb-sync-delta", title: title, children: text });
}

/** 顶部汇总：优先用引擎给的合计，老版本进度没有合计字段时按表求和。 */
function deltaTotals(pg) {
  var local = pg.local, remote = pg.remote;
  if (local && remote) return { local: local, remote: remote };
  local = { inserted: 0, updated: 0, deleted: 0 };
  remote = { inserted: 0, updated: 0, deleted: 0 };
  (pg.tables || []).forEach(function (x) {
    if (!x.ok || !x.local || !x.remote) return;
    local.inserted += x.local.inserted; local.updated += x.local.updated; local.deleted += x.local.deleted;
    remote.inserted += x.remote.inserted; remote.updated += x.remote.updated; remote.deleted += x.remote.deleted;
  });
  return { local: local, remote: remote };
}

function deltaText(delta) {
  return delta.inserted + "/" + delta.updated + "/" + delta.deleted;
}

function AccountTab(props) {
  var t = props.t;
  var api = useApi();
  var st = react.useState(null); var me = st[0]; var setMe = st[1];
  var st2 = react.useState({ email: "", password: "", signup: false }); var form = st2[0]; var setForm = st2[1];
  var st3 = react.useState(""); var msg = st3[0]; var setMsg = st3[1];
  var st4 = react.useState(false); var syncing = st4[0]; var setSyncing = st4[1];
  var st5 = react.useState(null); var syncStatus = st5[0]; var setSyncStatus = st5[1];
  var st6 = react.useState([]); var conflicts = st6[0]; var setConflicts = st6[1];
  var dc = DeviceCards(react, jsx);
  var dst = react.useState(null); var device = dst[0]; var setDevice = dst[1];
  var cst = react.useState(""); var copied = cst[0]; var setCopied = cst[1];
  // /device 与本机状态无关，未登录也要能看：和 /account 并行发，互相不阻塞。
  function loadDevice() {
    api.get("/device").then(function (r) { setDevice(r && typeof r === "object" ? r : { ok: false }); }, function (e) { setDevice({ ok: false, error: String((e && e.message) || e) }); });
  }
  function copyValue(key, text) {
    dc.copyText(text).then(function (ok) {
      setCopied(ok ? key : "");
      setMsg(ok ? "" : t("device_copy_failed"));
      if (ok) setTimeout(function () { setCopied(""); }, 2000);
    });
  }
  function jumpConflicts() {
    var el = typeof document !== "undefined" ? document.getElementById("wb-conflicts") : null;
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function refreshSync() {
    api.get("/sync/status").then(function (r) { if (r && r.ok) setSyncStatus(r); });
    api.get("/sync/conflicts?limit=" + ((props.preferences || {})["cloud.conflictLimit"] || 20)).then(function (r) { setConflicts(r && Array.isArray(r.conflicts) ? r.conflicts : []); });
  }
  function refresh() {
    loadDevice();
    api.get("/account").then(function (r) {
      setMe(r);
      if (r && r.logged_in && (r.mode === "shared" || r.mode === "private")) refreshSync();
    });
  }
  react.useEffect(function () { refresh(); }, []);
  react.useEffect(function () {
    if (!me || !me.logged_in || !["shared", "private"].includes(me.mode)) return undefined;
    var es = new EventSource("/workbench/api/events");
    function onSync() { refreshSync(); }
    es.addEventListener("sync-done", onSync);
    es.addEventListener("sync-status", onSync);
    return function () { es.close(); };
  }, [me && me.logged_in, me && me.mode]);
  function submit() {
    api.post("/account/login", { email: form.email, password: form.password, signup: form.signup }).then(function (r) {
      setMsg(r.ok ? "" : (r.error || "failed"));
      refresh();
    });
  }
  function prune() {
    api.post("/sync/conflicts/prune", {}).then(function (r) {
      setMsg(r && r.ok ? "" : t("sync_resolve_failed"));
      refreshSync();
    });
  }
  function resolve(id, action) {
    api.post("/sync/conflicts/" + id + "/resolve", { action: action }).then(function (r) {
      if (!r || !r.ok) setMsg(t("sync_resolve_failed"));
      refreshSync();
    });
  }
  if (!me) return jsx.jsx("div", { className: "wb-card", children: jsx.jsx("span", { className: "wb-msg", children: "…" }) });
  if (me.ok === false) {
    // /account 整体失败才走这里；云端不可达时后端仍会带回已保存的类型。
    return jsx.jsxs("div", { className: "wb-stack", children: [
      jsx.jsxs("div", { className: "wb-card wb-err", role: "alert", children: [
        t("cloud_read_failed") + " " + (me.error || ""),
        jsx.jsx("button", { type: "button", className: "wb-btn ghost", onClick: refresh, children: t("cloud_retry") }),
      ] }),
    ] });
  }
  var mode = me.mode || "none";
  // cloud_reachable === false 表示「配置是这个类型，但这轮连不上」，与「仅本机」是两件事。
  var offline = mode !== "none" && me.cloud_reachable === false;
  // 设备卡与设备列表：本机段永远渲染；列表在未登录/离线时降级为提示。
  var deviceCard = jsx.jsx(dc.DeviceCard, { t: t, device: device, copied: copied, onCopy: copyValue, onRefresh: refresh, onJumpConflicts: jumpConflicts });
  var deviceListCard = jsx.jsx(dc.DeviceListCard, { t: t, devices: (me && me.devices) || [], currentId: device && device.device_id, offline: offline });
  var settingsCard = jsx.jsxs("div", { className: "wb-card wb-sec", children: [
    jsx.jsx("span", { children: t("cloud_settings") + " · " + t("cloud_mode_" + mode) + (offline ? " · " + t("cloud_offline") : "") }),
    jsx.jsx("button", { type: "button", className: "wb-btn ghost", onClick: props.openConfig, children: t("cloud_open_config") }),
  ] });
  var offlineCard = offline ? jsx.jsxs("div", { className: "wb-card wb-err", role: "alert", children: [
    jsx.jsx("div", { className: "wb-msg", children: t("cloud_offline_hint") }),
    me.cloud_error ? jsx.jsx("div", { className: "wb-hint", children: me.cloud_error }) : null,
    jsx.jsx("button", { type: "button", className: "wb-btn ghost", onClick: refresh, children: t("cloud_retry") }),
  ] }) : null;
  if (mode === "none") return jsx.jsxs("div", { className: "wb-stack", children: [settingsCard, deviceCard] });
  if (!me.logged_in) {
    // 只有共享云端才需要账号登录；私人云端连不上时只给状态与重试。
    if (mode !== "shared" || offline) return jsx.jsxs("div", { className: "wb-stack", children: [settingsCard, offlineCard, deviceCard, mode === "shared" ? deviceListCard : null] });
    return jsx.jsxs("div", { className: "wb-stack", children: [
      settingsCard,
      deviceCard,
      jsx.jsxs("div", { className: "wb-card", children: [
        jsx.jsx("div", { className: "wb-msg", style: { marginBottom: 10 }, children: t("not_logged_in") }),
        jsx.jsxs("div", { className: "wb-form", children: [
          jsx.jsx("input", { className: "wb-input", placeholder: t("email"), value: form.email, onChange: function (e) { setForm(Object.assign({}, form, { email: e.target.value })); } }),
          jsx.jsx("input", { className: "wb-input", type: "password", placeholder: t("password"), value: form.password, onChange: function (e) { setForm(Object.assign({}, form, { password: e.target.value })); }, onKeyDown: function (e) { if (e.key === "Enter") submit(); } }),
          jsx.jsx(SW.Switch, { h: react.createElement, checked: !!form.signup, label: t("signup"), onChange: function (next) { setForm(Object.assign({}, form, { signup: next })); } }),
          jsx.jsx("button", { className: "wb-btn", onClick: submit, children: form.signup ? t("signup") : t("login") }),
        ] }),
        msg ? jsx.jsx("div", { className: "wb-err", style: { marginTop: 8 }, children: msg }) : null,
      ] }),
    ] });
  }
  var failed = syncStatus && Array.isArray(syncStatus.failed_tables) ? syncStatus.failed_tables : [];
  return jsx.jsxs("div", { className: "wb-stack", children: [
    settingsCard,
    offlineCard,
    jsx.jsxs("div", { className: "wb-card", children: [
      jsx.jsxs("div", { children: [t("logged_in_as"), " ", mode === "private" ? t("cloud_mode_private") : (me.user ? me.user.email : ""), " (", t("device_name"), ")"] }),
      jsx.jsxs("div", { className: "wb-form", style: { marginTop: 10 }, children: [
        jsx.jsx("button", { className: "wb-btn", disabled: syncing, onClick: function () {
          setSyncing(true);
          api.post("/sync/now").then(function (r) {
            setSyncing(false);
            if (r && r.ok && Array.isArray(r.failed_tables) && r.failed_tables.length) {
              setMsg(t("sync_partial") + ": " + r.failed_tables.join(", "));
            } else {
              setMsg(r && r.ok ? t("sync_ok") + " · " + t("sync_pushed") + " " + r.pushed + " · " + t("sync_pulled") + " " + r.pulled : (r && r.error || "fail"));
            }
            refreshSync();
          });
        }, children: syncing ? "…" : t("sync_now") }),
        mode === "shared" ? jsx.jsx("button", { className: "wb-btn ghost", onClick: function () { api.post("/account/logout").then(refresh); }, children: t("logout") }) : null,
      ] }),
      msg ? jsx.jsx("div", { className: "wb-msg", style: { marginTop: 8 }, children: msg }) : null,
      syncStatus && syncStatus.progress ? (function () {
        var pg = syncStatus.progress;
        var done = pg.total ? Math.min(pg.index || 0, pg.total) : 0;
        var pct = pg.total ? Math.round((done / pg.total) * 100) : 0;
        return jsx.jsxs("div", { className: "wb-sync-progress", children: [
          jsx.jsxs("div", { className: "wb-sync-progress-head", children: [
            jsx.jsx("b", { children: t("sync_progress") }),
            jsx.jsx("span", { children: pg.running ? t("cloud_syncing") : (pg.ok ? t("sync_ok") : t("sync_partial")) }),
            jsx.jsx("span", { className: "wb-sync-count", children: done + "/" + (pg.total || 0) }),
          ] }),
          jsx.jsx("div", { className: "wb-sync-bar", children: jsx.jsx("span", { style: { width: pct + "%" } }) }),
          (function () {
            if (!(pg.tables || []).length) return null;
            var totals = deltaTotals(pg);
            return jsx.jsxs("div", { className: "wb-sync-deltas", children: [
              jsx.jsxs("div", { className: "wb-sync-delta-sum", children: [
                jsx.jsx("b", { children: t("sync_delta_summary") }),
                jsx.jsx("span", { children: "↑ " + deltaText(totals.local) + " · ↓ " + deltaText(totals.remote) }),
                jsx.jsx("span", { className: "wb-sync-delta-hint", children: t("sync_delta_hint") }),
              ] }),
              jsx.jsx("ul", { className: "wb-sync-tables", children: pg.tables.map(function (x) {
                return jsx.jsxs("li", { className: x.ok ? "ok" : "fail", children: [
                  jsx.jsx("span", { className: "wb-sync-table-name", children: x.name }),
                  jsx.jsx("span", { className: "wb-sync-table-direction", children: "↑" }),
                  deltaCell(jsx, t, x.local, x.mode),
                  jsx.jsx("span", { className: "wb-sync-table-direction", children: "↓" }),
                  deltaCell(jsx, t, x.remote, x.mode),
                  jsx.jsx("span", { className: "wb-sync-table-state", children: x.ok ? "✓ " + (x.mode === "tree" ? t("sync_mode_tree") : t("sync_mode_row")) : "✗ " + (x.error || "") }),
                ] }, x.name + ":" + (x.ok ? "ok" : "fail"));
              }) }),
            ] });
          })(),
          pg.current ? jsx.jsx("div", { className: "wb-hint", children: t("sync_current_table") + "：" + pg.current }) : null,
        ] });
      })() : null,
      syncStatus ? jsx.jsxs("div", { className: "wb-sync-status", children: [
        jsx.jsxs("span", { children: [t("sync_last"), ": ", jsx.jsx("b", { children: syncStatus.last_sync_at ? new Date(syncStatus.last_sync_at).toLocaleString() : t("sync_never") })] }),
        jsx.jsxs("span", { children: [t("sync_conflicts"), ": ", jsx.jsx("b", { children: syncStatus.conflicts || 0 })] }),
        failed.length ? jsx.jsxs("span", { children: [t("sync_failed_tables"), ": ", jsx.jsx("b", { children: failed.join(", ") })] }) : null,
        syncStatus.schedule ? (function () {
          var sc = syncStatus.schedule;
          var skipText = {
            sync_busy: t("sync_skip_busy"),
            not_logged_in: t("sync_skip_not_logged_in"),
            loop_disabled: t("sync_skip_loop_disabled"),
            startup_no_creds: t("sync_skip_startup_no_creds"),
            startup_disabled: t("sync_skip_startup_disabled"),
          }[sc.skipped_reason];
          return jsx.jsxs("span", { children: [
            t("sync_next"), ": ",
            jsx.jsx("b", { children: sc.enabled && sc.next_run_at ? new Date(sc.next_run_at).toLocaleTimeString() : t("sync_paused") }),
            " · " + fill(t("sync_every_minutes"), { n: sc.interval_minutes || 1 }),
            skipText ? " · " + skipText : null,
          ] });
        })() : null,
        syncStatus.clock_offset ? jsx.jsxs("span", { children: [t("sync_clock"), ": ", jsx.jsx("b", { children: syncStatus.clock_offset + "ms" })] }) : null,
      ] }) : null,
    ] }),
    deviceCard,
    deviceListCard,
    jsx.jsxs("div", { className: "wb-card", id: "wb-conflicts", children: [
      jsx.jsxs("div", { className: "wb-sec", children: [
        jsx.jsx("h3", { children: t("sync_conflicts") + " (" + ((syncStatus && syncStatus.conflicts) || conflicts.length) + ")" }),
        jsx.jsx("span", { className: "wb-hint", children: t("sync_conflict_hint") }),
        jsx.jsx("span", { className: "wb-hint wb-conflict-refreshed", children: syncStatus && syncStatus.conflicts_refreshed_at ? fill(t("conflict_refreshed_at"), { time: new Date(syncStatus.conflicts_refreshed_at).toLocaleString() }) : t("conflict_never_refreshed") }),
        conflicts.length ? jsx.jsx("button", { type: "button", className: "wb-btn ghost wb-conflict-prune", onClick: prune, children: t("conflict_prune") }) : null,
      ] }),
      conflicts.length ? conflicts.map(function (c) {
        return jsx.jsx(ConflictRow, { conflict: c, t: t, lang: props.lang, onResolve: resolve }, c.id);
      }) : jsx.jsx("div", { className: "wb-msg", children: t("sync_no_conflicts") }),
    ] }),
  ] });
}

function AuditTab(props) {
  var t = props.t;
  var fst = react.useState({ action: "", actor: "", ok: "", q: "", since: "", until: "" });
  var filters = fst[0]; var setFilters = fst[1];
  var pst = react.useState(1); var page = pst[0]; var setPage = pst[1];
  // 默认页大小来自宿主配置 ui.auditPageSize；非法值回落 50，页内仍可临时切换。
  var initialSize = [20, 50, 100, 200].indexOf(Number(props.defaultPageSize)) >= 0 ? Number(props.defaultPageSize) : 50;
  var zst = react.useState(initialSize); var pageSize = zst[0]; var setPageSize = zst[1];
  var dst = react.useState(null); var data = dst[0]; var setData = dst[1];
  var sst = react.useState(null); var stats = sst[0]; var setStats = sst[1];
  var bst = react.useState(false); var busy = bst[0]; var setBusy = bst[1];
  var est = react.useState(""); var err = est[0]; var setErr = est[1];
  var ost = react.useState(null); var openId = ost[0]; var setOpenId = ost[1];

  var latest = react.useRef(0);
  var currentFilters = react.useRef(filters);
  function query(p, size, filters) {
    var qs = new URLSearchParams();
    if (filters.action) qs.set("actionPrefix", filters.action);
    if (filters.actor) qs.set("actor", filters.actor);
    if (filters.ok !== "") qs.set("ok", filters.ok);
    if (filters.q) qs.set("q", filters.q);
    if (filters.since) qs.set("since", filters.since);
    if (filters.until) qs.set("until", filters.until);
    qs.set("page", String(p));
    qs.set("pageSize", String(size || pageSize));
    qs.set("stats", "1");
    qs.set("rangeDays", "30");
    return qs.toString();
  }
  function load(p, size, selected) {
    var request = ++latest.current;
    setData(null);
    setOpenId(null);
    setPage(p || page);
    setBusy(true);
    setErr("");
    fetch("/workbench/api/audit?" + query(p || page, size, selected || currentFilters.current))
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (request !== latest.current) return;
        if (!j || j.ok === false) throw new Error((j && j.error) || t("audit_load_failed"));
        setData(j);
        setStats(j.stats || null);
        setPage(j.page || 1);
      })
      .catch(function (e) { if (request === latest.current) setErr(String((e && e.message) || e)); })
      .then(function () { if (request === latest.current) setBusy(false); });
  }
  react.useEffect(function () { load(1); return function () { latest.current++; }; }, []);

  function applyFilters(next) {
    currentFilters.current = next;
    setFilters(next);
    load(1, pageSize, next);
  }
  function field(key, value) { applyFilters(Object.assign({}, currentFilters.current, { [key]: value })); }
  function clearFilters() { applyFilters({ action: "", actor: "", ok: "", q: "", since: "", until: "" }); }
  function search() { load(1); }
  function setSize(n) {
    var size = Math.max(10, Math.min(200, Number(n) || 50));
    setPageSize(size);
    load(1, size);
  }
  function fmtTime(ms) {
    try { var d = new Date(Number(ms)); return d.toLocaleString(); } catch (e) { return String(ms); }
  }
  function shortJson(text, limit) {
    if (!text) return "";
    return String(text).length > (limit || 400) ? String(text).slice(0, limit || 400) + "…" : String(text);
  }

  var active = Object.keys(filters).filter(function (key) { return filters[key] !== ""; });
  var labels = { action: "audit_action_prefix", actor: "audit_actor", ok: "audit_ok", q: "audit_q", since: "audit_since", until: "audit_until" };
  function labeled(key, control) { return jsx.jsxs("label", { className: "wb-audit-field", children: [jsx.jsx("span", { children: t(labels[key]) }), control] }, key); }
  var summary = active.map(function (key) { return t(labels[key]) + "=" + (key === "ok" ? t(filters.ok === "true" ? "audit_ok_only" : "audit_fail_only") : filters[key]); }).join(" · ");
  var records = (data && data.records) || [];
  var total = data ? data.total : 0;
  var totalPages = Math.max(1, Math.ceil(total / pageSize));
  var statsText = stats
    ? t("audit_stats") + "：" + totalOf(stats) + " · " + t("audit_failed") + " " + (stats.failed || 0)
    : "";

  function totalOf(s) { return (t("audit_total") + " " + (s.total || 0)); }

  return jsx.jsxs(react.Fragment, { children: [
    jsx.jsxs("div", { className: "wb-card", children: [
      jsx.jsxs("div", { className: "wb-sec", children: [
        jsx.jsx("h3", { children: t("audit_filters") }),
        jsx.jsx("span", { className: "wb-hint", children: statsText }),
      ] }),
      jsx.jsxs("form", { className: "wb-audit-filters", onSubmit: function (e) { e.preventDefault(); search(); }, children: [
        labeled("action", jsx.jsx("input", { className: "wb-input", placeholder: t("audit_action_prefix"), value: filters.action, onChange: function (e) { field("action", e.target.value); } })),
        labeled("actor", jsx.jsx("select", { className: "wb-select", "aria-label": t("audit_actor"), value: filters.actor, onChange: function (e) { field("actor", e.target.value); }, children: [
          jsx.jsx("option", { value: "", children: t("audit_all") + " · " + t("audit_actor") }),
          jsx.jsx("option", { value: "agent", children: "agent" }),
          jsx.jsx("option", { value: "ui", children: "ui" }),
          jsx.jsx("option", { value: "sync", children: "sync" }),
        ] })),
        labeled("ok", jsx.jsx("select", { className: "wb-select", "aria-label": t("audit_ok"), value: filters.ok, onChange: function (e) { field("ok", e.target.value); }, children: [
          jsx.jsx("option", { value: "", children: t("audit_all") + " · " + t("audit_ok") }),
          jsx.jsx("option", { value: "true", children: t("audit_ok_only") }),
          jsx.jsx("option", { value: "false", children: t("audit_fail_only") }),
        ] })),
        labeled("q", jsx.jsx("input", { className: "wb-input", placeholder: t("audit_q"), value: filters.q, onChange: function (e) { field("q", e.target.value); } })),
        labeled("since", jsx.jsx("input", { className: "wb-input", type: "date", title: t("audit_since"), value: filters.since, onChange: function (e) { field("since", e.target.value); } })),
        labeled("until", jsx.jsx("input", { className: "wb-input", type: "date", title: t("audit_until"), value: filters.until, onChange: function (e) { field("until", e.target.value); } })),
        jsx.jsx("button", { className: "wb-btn", type: "submit", disabled: busy, children: busy ? "…" : t("audit_search") }),
        jsx.jsx("button", { className: "wb-btn ghost", type: "button", disabled: busy, onClick: function () { load(page); }, children: t("audit_refresh") }),
      ] }),
      jsx.jsxs("div", { className: "wb-audit-summary", role: "status", "aria-live": "polite", children: [
        jsx.jsx("span", { children: (summary ? t("audit_active") + "：" + summary : t("audit_all")) + " · " + (busy ? t("audit_loading") : err ? t("audit_load_failed") : t("audit_total") + " " + total) }),
        active.length ? jsx.jsx("button", { type: "button", className: "wb-btn ghost", onClick: clearFilters, children: t("audit_clear") }) : null,
      ] }),
      err ? jsx.jsx("div", { className: "wb-err", style: { marginTop: 10 }, children: err }) : null,
      jsx.jsx("div", { className: "wb-hint", style: { marginTop: 10 }, children: t("audit_reads_hint") + " · " + t("audit_retention") }),
    ] }),
    jsx.jsxs("div", { className: "wb-card", children: [
      jsx.jsxs("div", { className: "wb-sec", children: [
        jsx.jsx("h3", { children: t("tab_audit") }),
        jsx.jsx("span", { className: "wb-hint", children: (busy ? t("audit_loading") : err ? t("audit_load_failed") : t("audit_total") + " " + total) + " · " + page + " / " + totalPages + " " + t("audit_page") }),
      ] }),
      records.length
        ? jsx.jsx("div", { style: { overflowX: "auto" }, children: jsx.jsxs("table", { className: "wb-audit-table", children: [
            jsx.jsx("thead", { children: jsx.jsxs("tr", { children: [
              jsx.jsx("th", { children: t("audit_time") }),
              jsx.jsx("th", { children: t("audit_actor") }),
              jsx.jsx("th", { children: t("audit_action") }),
              jsx.jsx("th", { children: t("audit_ok") }),
              jsx.jsx("th", { children: t("audit_target") }),
              jsx.jsx("th", { children: t("audit_duration") }),
            ] }) }),
            jsx.jsx("tbody", { children: records.map(function (r) {
              var open = openId === r.id;
              return jsx.jsxs(react.Fragment, { children: [
                jsx.jsxs("tr", { className: "wb-audit-row", tabIndex: 0, "aria-expanded": open, onKeyDown: function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpenId(open ? null : r.id); } }, onClick: function () { setOpenId(open ? null : r.id); }, children: [
                  jsx.jsx("td", { className: "wb-audit-mono", children: fmtTime(r.at) }),
                  jsx.jsx("td", { children: jsx.jsx("span", { className: "wb-badge", children: r.actor }) }),
                  jsx.jsx("td", { className: "wb-audit-mono", children: r.action }),
                  jsx.jsx("td", { children: r.ok ? jsx.jsx("span", { className: "wb-audit-ok", children: "✓" }) : jsx.jsx("span", { className: "wb-audit-fail", children: "✗" }) }),
                  jsx.jsx("td", { className: "wb-audit-mono wb-audit-dim", children: r.target || "—" }),
                  jsx.jsx("td", { className: "wb-audit-dim", children: (r.durationMs || 0) + " ms" }),
                ] }),
                open ? jsx.jsx("tr", { children: jsx.jsx("td", { colSpan: 6, children: jsx.jsxs("div", { children: [
                  r.error ? jsx.jsxs("div", { children: [jsx.jsx("div", { className: "wb-audit-dim", children: t("audit_error") }), jsx.jsx("div", { className: "wb-audit-pre", children: r.error })] }) : null,
                  jsx.jsxs("div", { children: [jsx.jsx("div", { className: "wb-audit-dim", children: t("audit_detail") + " · id=" + r.id }), jsx.jsx("div", { className: "wb-audit-pre", children: shortJson(r.args, 1200) || "{}" }), r.result ? jsx.jsx("div", { className: "wb-audit-pre", children: shortJson(r.result, 1200) }) : null] }),
                ] }) }) }) : null,
              ] }, r.id);
            }) }),
          ] }) })
        : jsx.jsxs("div", { className: "wb-msg", children: [busy ? t("audit_loading") : err ? t("audit_load_failed") : t("audit_empty"), !busy && !err && active.length ? jsx.jsx("button", { className: "wb-btn ghost", onClick: clearFilters, children: t("audit_clear") }) : null] }),
      jsx.jsxs("div", { className: "wb-audit-pager", children: [
        jsx.jsx("button", { className: "wb-btn ghost", disabled: busy || page <= 1, onClick: function () { load(page - 1); }, children: t("audit_prev") }),
        jsx.jsx("button", { className: "wb-btn ghost", disabled: busy || page >= totalPages, onClick: function () { load(page + 1); }, children: t("audit_next") }),
        jsx.jsx("select", { className: "wb-select", "aria-label": t("audit_page_size"), value: String(pageSize), onChange: function (e) { setSize(e.target.value); }, children: [20, 50, 100, 200].map(function (n) { return jsx.jsx("option", { value: String(n), children: n + " / " + t("audit_page") }, n); }) }),
      ] }),
    ] }),
  ] });
}
return { AccountTab, BackupTab, AuditTab, ConflictRow, deltaCell, deltaTotals, deltaText };
};
