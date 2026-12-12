// 「同步与冲突」面板：一张卡按表回答「这轮同步了什么、哪张表有冲突」。
// 数据来自 /sync/status.progress.tables 与 /sync/conflicts 两份，这里只做按表名对齐呈现，
// 不改后端字段；表名归一化只用于对齐（site-node 与 site_node 视为同一张表）。
var ConflictDiff = require("../data/conflict-diff.cjs");
// 长清单折叠走共享面板，不手写 <details>。
var createDisclosure = require("../../../../addons/lib/disclosure.cjs").createDisclosure;

// 极简模板填充：文案里的 {n} / {time} 由调用方给值，缺失时保留原样便于发现漏填。
function fill(template, values) {
  if (typeof template !== "string") return "";
  return template.replace(/\{(\w+)\}/g, function (match, key) {
    return values && values[key] !== undefined ? String(values[key]) : match;
  });
}

/** 表名归一化：只用于把两份数据对齐，显示仍用原始表名。 */
function tableKey(name) {
  return String(name || "").trim().toLowerCase().replace(/[-.\s]+/g, "_");
}

function deltaSum(delta) {
  if (!delta) return 0;
  return (Number(delta.inserted) || 0) + (Number(delta.updated) || 0) + (Number(delta.deleted) || 0);
}

/**
 * 策略粗分类：整体策略（whole）的统计口径与行级不同，界面只需要知道这一个区别；
 * 老进度快照只带 mode，按 tree 兼容。
 */
function entryKind(entry) {
  if (!entry) return null;
  if (entry.kind) return entry.kind === "whole" ? "whole" : "rows";
  return entry.mode === "tree" ? "whole" : "rows";
}

/** 状态前缀用的策略显示名：注册表给的 label 优先，老进度按 kind/mode 兜底。 */
function strategyLabel(t, entry) {
  if (!entry) return "";
  if (entry.label) return String(entry.label);
  if (entryKind(entry) === "whole") return t("sync_mode_tree");
  if (entry.strategy && entry.strategy !== "row") return String(entry.strategy);
  return t("sync_mode_row");
}

/**
 * 增/改/删三连：失败的表没有统计，显示「—」而不是 0，免得把「没数」读成「没有变化」。
 * 整体策略整表上传，同一组数字是「相对同步前的差异行数」，用 title 说明口径。
 */
function deltaCell(jsx, t, delta, kind) {
  var text = delta ? delta.inserted + "/" + delta.updated + "/" + delta.deleted : "—";
  var title = delta
    ? t("sync_added") + " " + delta.inserted + " · " + t("sync_updated") + " " + delta.updated + " · " + t("sync_deleted") + " " + delta.deleted
    : "";
  if (delta && kind === "whole") title = t("sync_tree_delta") + (title ? "\n" + title : "");
  return jsx.jsx("span", { className: "wb-sync-delta", title: title, children: text });
}

/**
 * 增/改/删按类型拆开上色：每个数字单独一粒胶囊，蓝绿=新增、琥珀=修改、红=删除，
 * 表里三列固定顺序，扫一眼就知道哪类动作产生了多少行。0 与「没数」都弱化。
 * side 决定口径说明：「device」是落到本机的变更，「cloud」是推到云端的变更，
 * 两侧「新增」的判定方向相反，不能共用一句提示。
 */
function numChip(jsx, t, kind, value, side) {
  var n = value === null || value === undefined ? null : Number(value) || 0;
  var rule = t(side ? "sync_" + side + "_" + kind + "_hint" : "sync_" + kind + "_hint");
  return jsx.jsx("span", {
    className: "wb-sync-num " + kind + (n ? "" : " zero"),
    title: rule + " " + (n === null ? "—" : n),
    children: n === null ? "—" : String(n),
  });
}

function deltaChips(jsx, t, delta, kind, side) {
  if (!delta) return jsx.jsx("span", { className: "wb-sync-nums empty", children: "—" });
  var title = t("sync_added") + " " + delta.inserted + " · " + t("sync_updated") + " " + delta.updated + " · " + t("sync_deleted") + " " + delta.deleted;
  if (kind === "whole") title = t("sync_tree_delta") + "\n" + title;
  return jsx.jsxs("span", { className: "wb-sync-nums", title: title, children: [
    numChip(jsx, t, "ins", delta.inserted, side),
    numChip(jsx, t, "upd", delta.updated, side),
    numChip(jsx, t, "del", delta.deleted, side),
  ] });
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

/**
 * 把两份数据按表合成行：进度列出本轮同步过的表，冲突列出有留档的表；
 * 只在一边出现的表也要成行（有冲突但本轮没同步的表不能丢）。
 * 排序口径：失败 > 有冲突 > 有变更 > 其余，同级按表名，避免每轮刷新行序跳动。
 */
function mergeSyncRows(progress, conflicts) {
  var rows = [];
  var byKey = {};
  function ensure(name) {
    var key = tableKey(name);
    if (!byKey[key]) {
      byKey[key] = { key: key, name: String(name || ""), progress: null, conflicts: [] };
      rows.push(byKey[key]);
    }
    return byKey[key];
  }
  var tables = progress && Array.isArray(progress.tables) ? progress.tables : [];
  tables.forEach(function (entry) {
    if (!entry || !entry.name) return;
    var row = ensure(entry.name);
    row.progress = entry;
    row.name = String(entry.name);
  });
  (Array.isArray(conflicts) ? conflicts : []).forEach(function (conflict) {
    if (!conflict) return;
    ensure(conflict.table_name).conflicts.push(conflict);
  });
  rows.forEach(function (row) {
    var entry = row.progress;
    row.failed = !!(entry && entry.ok === false);
    row.changed = !!(entry && (deltaSum(entry.local) + deltaSum(entry.remote) > 0));
    row.rank = row.failed ? 0 : row.conflicts.length ? 1 : row.changed ? 2 : 3;
  });
  rows.sort(function (a, b) {
    return a.rank - b.rank || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
  });
  return rows;
}

/**
 * 一条冲突：头部是「表 · 行 id」与来源，下面是可展开的字段级对照。
 * 用户要在这三选一之前知道两边到底差在哪，所以按钮上直接报差异条数。
 */
function createConflictRow(react, jsx) {
  return function ConflictRow(props) {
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
  };
}

/** 下次同步：暂停时只说暂停，排了计划才说具体时间与间隔。 */
function scheduleText(t, schedule) {
  if (!schedule) return t("sync_paused");
  var skipText = {
    sync_busy: t("sync_skip_busy"),
    not_logged_in: t("sync_skip_not_logged_in"),
    loop_disabled: t("sync_skip_loop_disabled"),
    startup_no_creds: t("sync_skip_startup_no_creds"),
    startup_disabled: t("sync_skip_startup_disabled"),
  }[schedule.skipped_reason];
  var head = schedule.enabled && schedule.next_run_at
    ? new Date(schedule.next_run_at).toLocaleTimeString()
    : t("sync_paused");
  var text = head + " · " + fill(t("sync_every_minutes"), { n: schedule.interval_minutes || 1 });
  return skipText ? text + " · " + skipText : text;
}

module.exports = function createSyncPanel(react, jsx) {
  var Disclosure = createDisclosure(react).Disclosure;
  var ConflictRow = createConflictRow(react, jsx);

  /** 一格指标：标签在上、值在下，窄屏靠网格换列而不是挤压文字。 */
  function metric(label, value, tone, title) {
    return jsx.jsxs("div", { className: "wb-sync-metric" + (tone ? " " + tone : ""), title: title || "", children: [
      jsx.jsx("span", { className: "wb-sync-metric-k", children: label }),
      jsx.jsx("span", { className: "wb-sync-metric-v", children: value }),
    ] });
  }

  function SyncPanel(props) {
    var t = props.t;
    var lang = props.lang;
    var ss = props.syncStatus || null;
    var pg = ss && ss.progress ? ss.progress : null;
    var conflicts = Array.isArray(props.conflicts) ? props.conflicts : [];
    // 声明为临时/未声明的表：同步引擎根本不会碰它们，这里只把「为什么没同步」讲清楚。
    var excluded = ss && Array.isArray(ss.excluded) ? ss.excluded : [];
    // 没写 sync.tables 的域仍在按迁移期兼容回退：标出来源，别让「看起来在同步」掩盖声明缺失。
    var fallbackDomains = ss && Array.isArray(ss.fallback_domains) ? ss.fallback_domains : [];
    var rows = mergeSyncRows(pg, conflicts);
    var openState = react.useState({}); var openRows = openState[0]; var setOpenRows = openState[1];
    var failed = rows.filter(function (row) { return row.failed; });
    var conflicted = rows.filter(function (row) { return row.conflicts.length > 0; });
    // 行级失败：表本身算成功，但这些行没落进本机。与「失败的表」分开呈现——
    // 表全绿时如果只看到「失败的表 0」，就会误判成数据全到了。
    var rowFailures = ss && Array.isArray(ss.row_failures) ? ss.row_failures : [];
    var rowFailuresTotal = Number(ss && ss.row_failures_total) || rowFailures.length;
    var busyRows = rows.filter(function (row) { return row.rank <= 2; });
    var quietRows = rows.filter(function (row) { return row.rank === 3; });
    var totals = pg ? deltaTotals(pg) : null;
    var done = pg && pg.total ? Math.min(pg.index || 0, pg.total) : 0;
    var pct = pg && pg.total ? Math.round((done / pg.total) * 100) : 0;
    var running = !!(pg && pg.running);
    var statusText = running ? t("cloud_syncing") : !pg ? t("sync_never") : pg.ok ? t("sync_ok") : t("sync_partial");
    var conflictCount = ss && typeof ss.conflicts === "number" ? ss.conflicts : conflicts.length;

    // 有冲突的表默认摊开：这是用户最需要先看到的差异，不该藏在一次点击之后；
    // 用户手动收起的表记进 openRows，后续刷新仍尊重这个选择。
    function rowOpen(row) {
      return openRows[row.key] !== undefined ? openRows[row.key] : row.conflicts.length > 0;
    }

    function toggleRow(row) {
      var next = Object.assign({}, openRows);
      next[row.key] = !rowOpen(row);
      setOpenRows(next);
    }

    /**
     * 一行 = 一张表：表名 / 本机变更三连 / 云端变更三连 / 状态 / 冲突 / 详情，列序与表头一致。
     * 引擎的字段名是统计口径侧而不是变更落点：entry.local 是推送侧（行要进云端），
     * entry.remote 是拉取侧（行要落到本机）。所以「本机变更」取 remote、「云端变更」取 local。
     */
    function rowNode(row) {
      var entry = row.progress;
      var open = rowOpen(row);
      var details = row.conflicts.length > 0 || !!(entry && entry.ok === false);
      var state = !entry
        ? "—"
        : entry.ok
          ? "✓ " + strategyLabel(t, entry)
          : "✗ " + (entry.error || "");
      return jsx.jsxs("div", { className: "wb-sync-trow" + (row.failed ? " fail" : "") + (row.conflicts.length ? " conflict" : ""), children: [
        jsx.jsxs("div", { className: "wb-sync-tcells", children: [
          jsx.jsx("span", { className: "wb-sync-tname", children: row.name }),
          deltaChips(jsx, t, entry ? entry.remote : null, entryKind(entry), "device"),
          deltaChips(jsx, t, entry ? entry.local : null, entryKind(entry), "cloud"),
          jsx.jsx("span", { className: "wb-sync-tstate", title: state, children: state }),
          row.conflicts.length
            ? jsx.jsx("span", { className: "wb-sync-badge", children: fill(t("sync_row_conflicts"), { n: row.conflicts.length }) })
            : jsx.jsx("span", { className: "wb-sync-badge none", children: "" }),
          details
            ? jsx.jsx("button", {
                type: "button",
                className: "wb-btn ghost wb-sync-row-toggle",
                "aria-expanded": open ? "true" : "false",
                onClick: function () { toggleRow(row); },
                children: open ? t("sync_row_collapse") : t("sync_row_details"),
              })
            : jsx.jsx("span", {}),
        ] }),
        open ? jsx.jsxs("div", { className: "wb-sync-row-body", children: [
          entry && entry.ok === false ? jsx.jsx("div", { className: "wb-err wb-sync-row-error", children: entry.error || t("sync_partial") }) : null,
          row.conflicts.map(function (conflict) {
            return jsx.jsx(ConflictRow, { conflict: conflict, t: t, lang: lang, onResolve: props.onResolve }, conflict.id);
          }),
        ] }) : null,
      ] }, row.key);
    }

    var head = jsx.jsxs("div", { className: "wb-sync-panel-head", children: [
      jsx.jsx("b", { children: t("sync_panel_title") }),
      jsx.jsx("span", { className: "wb-hint", children: statusText }),
      pg ? jsx.jsx("span", { className: "wb-sync-count", children: done + "/" + (pg.total || 0) }) : null,
      jsx.jsx("button", { type: "button", className: "wb-btn", disabled: props.syncing, onClick: props.onSync, children: props.syncing ? "…" : t("sync_now") }),
    ] });

    return jsx.jsxs("div", { className: "wb-card wb-sync-panel", id: "wb-conflicts", children: [
      head,
      pg ? jsx.jsx("div", { className: "wb-sync-bar", children: jsx.jsx("span", { style: { width: pct + "%" } }) }) : null,
      pg && pg.current ? jsx.jsx("div", { className: "wb-hint wb-sync-current", children: t("sync_current_table") + "：" + pg.current }) : null,
      props.msg ? jsx.jsx("div", { className: "wb-msg wb-sync-msg", children: props.msg }) : null,
      // 汇总：本机变更与云端变更各一组彩色数字，与下表两列的胶囊一一对应。
      // 与逐表行同一套映射：本机变更 = 引擎 remote（落到本机），云端变更 = 引擎 local（进云端）。
      jsx.jsx("div", { className: "wb-sync-deltas", children:
        jsx.jsxs("div", { className: "wb-sync-delta-sum", title: t("sync_delta_hint"), children: [
          jsx.jsx("b", { children: t("sync_delta_summary") }),
          totals ? jsx.jsxs("span", { className: "wb-sync-sum-group", children: [
            jsx.jsx("span", { className: "wb-sync-sum-label", children: t("sync_col_device") }),
            deltaChips(jsx, t, totals.remote, null, "device"),
          ] }) : null,
          totals ? jsx.jsxs("span", { className: "wb-sync-sum-group", children: [
            jsx.jsx("span", { className: "wb-sync-sum-label", children: t("sync_col_cloud") }),
            deltaChips(jsx, t, totals.local, null, "cloud"),
          ] }) : jsx.jsx("span", { children: "—" }),
        ] }),
      }),
      // 口径写成可见的一行：两列按「变更落在哪一侧」读，逐项条件挂在列头的 title 上。
      // 只在有进度时显示，空态不必解释一张不存在的表。
      pg ? jsx.jsx("div", { className: "wb-hint wb-sync-delta-note", children: t("sync_delta_hint") }) : null,
      jsx.jsxs("div", { className: "wb-sync-metrics", children: [
        metric(t("sync_last"), ss && ss.last_sync_at ? new Date(ss.last_sync_at).toLocaleString() : t("sync_never")),
        metric(t("sync_conflicts"), String(conflictCount), conflictCount ? "bad" : ""),
        metric(t("sync_failed_tables"), String(failed.length), failed.length ? "bad" : "", failed.length ? failed.map(function (row) { return row.name; }).join(", ") : ""),
        rowFailuresTotal ? metric(t("sync_partial_rows"), String(rowFailuresTotal), "bad", t("sync_partial_hint")) : null,
        metric(t("sync_next"), scheduleText(t, ss && ss.schedule)),
        ss && ss.clock_offset ? metric(t("sync_clock"), ss.clock_offset + "ms") : null,
      ] }),
      // 行级失败清单：表 + 行 id + 方向 + 错误平铺，后端最多给 20 条，总数在指标里单独显示。
      // 带 title 让超长错误能在悬停时看全，不再只留一句「同步成功」。
      rowFailuresTotal ? jsx.jsxs("div", { className: "wb-sync-rowfail", children: [
        jsx.jsx("div", { className: "wb-hint", children: t("sync_partial_hint") }),
        jsx.jsx("div", { className: "wb-sync-rowfail-list", children: rowFailures.map(function (it, i) {
          return jsx.jsxs("div", { className: "wb-sync-rowfail-item", title: String(it.error || ""), children: [
            jsx.jsx("b", { children: String(it.table || "") }),
            jsx.jsx("span", { className: "wb-sync-rowfail-id", children: "#" + String(it.row_id || "") }),
            jsx.jsx("span", { className: "wb-sync-rowfail-dir", children: "→ " + t(it.phase === "push" ? "sync_col_cloud" : "sync_col_device") }),
            jsx.jsx("i", { children: String(it.error || "") }),
          ] }, String(it.table) + "-" + String(it.row_id) + "-" + i);
        }) }),
      ] }) : null,
      fallbackDomains.length
        ? jsx.jsx("div", { className: "wb-hint wb-sync-fallback", children: fill(t("sync_fallback_notice"), { domains: fallbackDomains.join(", ") }) })
        : null,
      conflicted.length ? jsx.jsxs("div", { className: "wb-sync-conflict-note", children: [
        jsx.jsx("span", { className: "wb-hint", children: t("sync_conflict_hint") }),
        jsx.jsx("span", { className: "wb-hint", children: ss && ss.conflicts_refreshed_at ? fill(t("conflict_refreshed_at"), { time: new Date(ss.conflicts_refreshed_at).toLocaleString() }) : t("conflict_never_refreshed") }),
        jsx.jsx("button", { type: "button", className: "wb-btn ghost wb-conflict-prune", onClick: props.onPrune, children: t("conflict_prune") }),
      ] }) : null,
      // 表头固定列：表 / 本机变更三连 / 云端变更三连 / 状态 / 冲突 / 详情。
      busyRows.length ? jsx.jsxs("div", { className: "wb-sync-rows", children: [
        jsx.jsxs("div", { className: "wb-sync-thead", children: [
          jsx.jsx("span", { children: t("sync_col_table") }),
          jsx.jsxs("span", { title: t("sync_col_device_hint"), children: [t("sync_col_device"), jsx.jsx("i", { className: "wb-sync-legend", children: t("sync_col_legend") })] }),
          jsx.jsxs("span", { title: t("sync_col_cloud_hint"), children: [t("sync_col_cloud"), jsx.jsx("i", { className: "wb-sync-legend", children: t("sync_col_legend") })] }),
          jsx.jsx("span", { children: t("sync_col_state") }),
          jsx.jsx("span", { children: t("sync_conflicts") }),
          jsx.jsx("span", {}),
        ] }),
        busyRows.map(rowNode),
      ] }) : null,
      quietRows.length
        ? jsx.jsx(Disclosure, {
            className: "wb-sync-quiet-disc",
            attrs: { "data-sync-quiet": "1" },
            title: fill(t("sync_other_tables"), { n: quietRows.length }),
            meta: t("sync_quiet_meta"),
            // 无变更的表也按上面的表名走等宽字体、同一套状态标记，排成自适应网格，
            // 不再是从表格掉回一串裸文本列表；它们全是 0/0/0，再铺三列数字只会更吵。
            children: jsx.jsx("div", { className: "wb-sync-quiet", children: quietRows.map(function (row) {
              var entry = row.progress;
              var state = !entry
                ? "—"
                : entry.ok
                  ? "✓ " + strategyLabel(t, entry)
                  : "✗ " + (entry.error || t("sync_partial"));
              return jsx.jsxs("div", { className: "wb-sync-quiet-item" + (entry && entry.ok === false ? " fail" : ""), title: state, children: [
                jsx.jsx("span", { className: "wb-sync-quiet-name", children: row.name }),
                jsx.jsx("span", { className: "wb-sync-quiet-state", children: state }),
              ] }, row.key);
            }) }),
          })
        : null,
      // 临时表与未声明表：可见、置灰、不可勾选，并直接给出补齐办法。
      excluded.length
        ? jsx.jsx(Disclosure, {
            className: "wb-sync-excluded-disc",
            attrs: { "data-sync-excluded": "1" },
            title: fill(t("sync_excluded_tables"), { n: excluded.length }),
            meta: t("sync_excluded_meta"),
            children: jsx.jsx("div", { className: "wb-sync-excluded", children: excluded.map(function (item) {
              // 原因优先：空清单与缺列都要说清「是声明没写对，还是表结构不匹配」。
              var kind = item.reason === "empty_list"
                ? t("sync_excluded_kind_empty_list")
                : item.reason === "missing_updated_at"
                  ? t("sync_excluded_kind_missing_updated_at")
                  : item.persistence === "ephemeral"
                    ? t("sync_excluded_kind_ephemeral")
                    : t("sync_excluded_kind_undeclared");
              var warn = item.reason === "missing_updated_at" || item.reason === "empty_list" || item.persistence === "undeclared";
              return jsx.jsxs("div", {
                className: "wb-sync-excluded-item" + (warn ? " is-warn" : ""),
                title: fill(t("sync_excluded_hint"), { kind: kind }),
                children: [
                  jsx.jsx("span", { className: "wb-sync-excluded-name", children: item.name }),
                  jsx.jsx("span", { className: "wb-sync-excluded-badge", children: kind }),
                ],
              }, (item.domainId || "") + "/" + item.name);
            }) }),
          })
        : null,
      !rows.length ? jsx.jsx("div", { className: "wb-msg", children: t("sync_no_conflicts") }) : null,
    ] });
  }

  return { SyncPanel: SyncPanel, ConflictRow: ConflictRow, deltaCell: deltaCell, deltaTotals: deltaTotals, deltaText: deltaText, mergeSyncRows: mergeSyncRows, scheduleText: scheduleText };
};
