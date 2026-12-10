/** 统计页「任务节点」全局范围：子树解析、根节点零回归、回退提示、空子树、日历跟随、只读。 */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { ensureSchema, todayStr } from "../../../packages/addons/tasks/lib/db/db.js";
import { registerTaskActions } from "../../../packages/addons/tasks/lib/tasks.js";
import { statsReport } from "../../../packages/addons/tasks/lib/stats/stats.js";
import { activityCalendar, registerActivityCalendarAction } from "../../../packages/addons/tasks/lib/stats/activity-calendar.js";
import { resolveNodeScope, scopeFilter, ROOT_NODE_ID } from "../../../packages/addons/tasks/lib/stats/node-scope.js";

const db = new DatabaseSync(":memory:");
try {
  ensureSchema(db, () => {});
  const now = Date.now();
  const insertNode = (id, name, type, parent, path) =>
    db.prepare("INSERT INTO task_node (id,name,type,parent_id,path,created_at,updated_at) VALUES (?,?,?,?,?,?,?)").run(id, name, type, parent, path, now, now);
  // 树：根 1 → g1（组）→ t1（表）；g1 → g1a（子组）→ t2（表）；根 → t3（表）；g2 是空组。
  insertNode("g1", "组一", "0", "1", "/1/g1/");
  insertNode("g1a", "子组", "0", "g1", "/1/g1/g1a/");
  insertNode("g2", "空组", "0", "1", "/1/g2/");
  insertNode("t1", "表一", "1", "g1", "/1/g1/t1/");
  insertNode("t2", "表二", "1", "g1a", "/1/g1/g1a/t2/");
  insertNode("t3", "表三", "1", "1", "/1/t3/");

  const today = todayStr();
  let serial = 0;
  // 12 点整的本地时间，避免时区把日期挪到前后一天。
  const localMs = (y, m, d) => new Date(y, m - 1, d, 12, 0, 0).getTime();
  const insertTask = (table, status, extra = {}) => {
    const id = "task-" + ++serial;
    const row = { publish: "2026-11-01", target: "2026-11-20", done: null, shutdown: null, difficulty: 2, created: now, ...extra };
    db.prepare(
      "INSERT INTO task (id,title,table_id,status,priority,difficulty,publish_date,target_date,done_date,shutdown_date,claimed_at,deleted_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
    ).run(id, "任务 " + serial, table, status, 2, row.difficulty, row.publish, row.target, row.done, row.shutdown, null, null, row.created, row.created);
    return id;
  };
  // 子树内：t1 两条（0/2）、t2 一条（0）、t3 一条（1）；另有一条表已不在树里，只有根节点能看到它。
  insertTask("t1", "0", { publish: "2026-11-10", created: localMs(2026, 11, 5) });
  insertTask("t1", "2", { done: "2026-11-09", difficulty: 3 });
  insertTask("t2", "0", { publish: "2026-11-05" });
  insertTask("t3", "1", { shutdown: "2026-11-08" });
  insertTask("ghost-table", "0", { publish: "2026-11-07", created: localMs(2026, 11, 2) });
  // 今日活动：t1、t2 各一条今天发布的任务，用来验证「今日指标跟随节点范围」。
  insertTask("t1", "0", { publish: today });
  insertTask("t2", "0", { publish: today });

  const definitions = new Map();
  const api = { db, action: (name, def) => definitions.set(name, def) };
  registerTaskActions(api);
  registerActivityCalendarAction(api);
  const call = (name, args = {}) => definitions.get(name).execute(args);
  const report = (args = {}) => statsReport(db, args);
  // 根节点的几种写法只在 scope.requested 上不同，比较数字时把它抹平。
  const strip = (r) => {
    const copy = { ...r, scope: { ...r.scope, requested: "" } };
    delete copy.generatedAt;
    return copy;
  };

  // 1) 根节点：省略 / "1" / "all" / "0" 必须完全一致，且与旧版本（无 nodeId）逐字段相同。
  const rootDefault = report({ range: "30d" });
  assert.equal(rootDefault.scope.isRoot, true);
  assert.equal(rootDefault.scope.nodeId, ROOT_NODE_ID);
  const treeTables = () => db.prepare("SELECT COUNT(*) AS n FROM task_node WHERE deleted_at IS NULL AND type='1'").get().n;
  assert.equal(rootDefault.scope.tableCount, treeTables(), "root echoes the number of task tables in the tree");
  assert.deepEqual(rootDefault.warnings, [], "root scope has no scope warnings");
  for (const nodeId of ["1", "all", "0", ""]) {
    assert.deepEqual(strip(report({ range: "30d", nodeId })), strip(rootDefault), "root alias keeps the legacy numbers: " + nodeId);
  }
  assert.equal(rootDefault.totals.total, 7, "root counts every surviving task, including orphan tables");

  // 2) 选任务组 = 其下全部任务表（含孙级），选子组只看自己的子树。
  const g1 = report({ range: "30d", nodeId: "g1" });
  assert.equal(g1.scope.isRoot, false);
  assert.equal(g1.scope.tableCount, 2, "group scope expands to t1 + t2");
  assert.equal(g1.scope.nodePath, "全部任务组 / 组一");
  assert.equal(g1.totals.total, 5, "group scope drops tasks outside the subtree");
  assert.deepEqual(g1.rankings.tables.map((t) => t.id).sort(), ["t1", "t2"]);
  // 组排行按一级任务组归并：t2 在 g1a 下，仍然归到一级组 g1。
  assert.deepEqual(g1.rankings.groups.map((g) => g.id).sort(), ["g1"]);
  const g1a = report({ range: "30d", nodeId: "g1a" });
  assert.equal(g1a.scope.tableCount, 1);
  assert.equal(g1a.totals.total, 2, "nested group only sees its own tables");
  assert.deepEqual(g1a.rankings.tables.map((t) => t.id), ["t2"]);

  // 3) 选任务表 = 该表；状态构成、趋势、清单、排行都必须跟着收窄。
  const t1 = report({ range: "30d", nodeId: "t1" });
  assert.equal(t1.scope.tableCount, 1);
  assert.equal(t1.totals.total, 3);
  assert.deepEqual(t1.breakdowns.status.map((s) => [s.key, s.count]), [["0", 2], ["1", 0], ["2", 1], ["4", 0]]);
  assert.deepEqual(t1.lists.recentPublish.map((r) => r.tableId).filter((id) => id !== "t1" && id !== "ghost-table"), []);
  assert.ok(t1.lists.recentPublish.every((r) => r.tableId === "t1"), "recent lists stay inside the subtree");
  assert.ok(t1.trend.every((b) => b.created >= 0), "trend buckets still render for a narrow scope");
  const t3 = report({ range: "30d", nodeId: "t3" });
  assert.equal(t3.totals.total, 1);
  assert.deepEqual(t3.breakdowns.status.map((s) => [s.key, s.count]), [["0", 0], ["1", 1], ["2", 0], ["4", 0]]);

  // 4) 空子树：统计全 0，但明确给 node_scope_empty，不能伪装成「全库为 0」。
  const g2 = report({ range: "30d", nodeId: "g2" });
  assert.equal(g2.scope.tableCount, 0);
  assert.equal(g2.totals.total, 0);
  assert.equal(g2.trend.every((b) => b.created === 0 && b.done === 0 && b.due === 0), true);
  assert.deepEqual(g2.lists.recentPublish, []);
  assert.deepEqual(g2.rankings.tables, []);
  const emptyWarning = g2.warnings.find((w) => w.code === "node_scope_empty");
  assert.ok(emptyWarning, "empty subtree must be explained");
  assert.match(emptyWarning.message, /统计均为 0/);

  // 5) 非法 / 已删除节点：回退根节点并留痕，绝不静默统计全库。
  const bogus = report({ range: "30d", nodeId: "does-not-exist" });
  assert.equal(bogus.scope.fallback, true);
  assert.equal(bogus.scope.requested, "does-not-exist");
  assert.equal(bogus.scope.isRoot, true);
  assert.equal(bogus.totals.total, rootDefault.totals.total, "fallback shows root numbers");
  const fallbackWarning = bogus.warnings.find((w) => w.code === "node_scope_fallback");
  assert.ok(fallbackWarning, "fallback must be reported");
  assert.match(fallbackWarning.message, /已回退到根节点/);
  db.prepare("UPDATE task_node SET deleted_at=? WHERE id='t3'").run(now);
  const deleted = report({ range: "30d", nodeId: "t3" });
  assert.equal(deleted.scope.fallback, true, "soft-deleted node falls back instead of counting nothing");
  assert.ok(deleted.warnings.some((w) => w.code === "node_scope_fallback"));
  db.prepare("UPDATE task_node SET deleted_at=NULL WHERE id='t3'").run();

  // 6) 今日指标跟随节点范围；tasks.stats 没有节点范围，仍是全库。
  assert.equal(rootDefault.today.published, 2);
  assert.equal(report({ nodeId: "t1" }).today.published, 1);
  assert.equal(report({ nodeId: "t2" }).today.published, 1);
  assert.equal(report({ nodeId: "t3" }).today.published, 0);
  assert.equal(call("tasks.stats").todayActivity.published, 2, "tasks.stats stays full-database");

  // 7) 与时间范围叠加：同一子树在「全部」与指定区间下都只看子树，区间只改事件窗口。
  const scopedAll = report({ range: "all", nodeId: "g1" });
  assert.equal(scopedAll.totals.total, g1.totals.total, "stock is range-independent");
  assert.equal(scopedAll.range.from, "2026-11-05", "the all-range start is computed inside the subtree");
  assert.equal(report({ range: "all" }).range.from, "2026-11-02", "root keeps the global start");
  const scopedFromTo = report({ from: "2026-11-01", to: "2026-11-30", nodeId: "g1" });
  assert.equal(scopedFromTo.totals.total, g1.totals.total);
  assert.equal(scopedFromTo.scope.nodeId, "g1");

  // 8) 年度活动日历用同一套解析，非法 id 同样回退根节点。
  const calendar = (args) => activityCalendar(db, { year: 2026, ...args });
  const calRoot = calendar({});
  const calT1 = calendar({ nodeId: "t1" });
  assert.equal(calRoot.scope.isRoot, true);
  assert.equal(calT1.scope.tableCount, 1);
  // t1 有 3 条任务：3 次发布、1 次完成、1 次接取（COALESCE 兜底）、3 个目标日；total 只累加四类事件。
  assert.equal(calT1.totals.publish, 3);
  assert.equal(calT1.totals.done, 1);
  assert.equal(calT1.totals.claimed, 1);
  assert.equal(calT1.totals.target, 3);
  assert.equal(calT1.totals.total, 5);
  for (const key of ["publish", "done", "shutdown", "target"]) {
    assert.ok(calRoot.totals[key] >= calT1.totals[key], "root calendar is a superset: " + key);
  }
  assert.ok(calT1.totals.publish <= calRoot.totals.publish);
  assert.equal(calendar({ nodeId: "nope" }).scope.fallback, true);

  // 9) 只读：统计不能写库。
  const before = db.prepare("SELECT total_changes() AS n").get().n;
  for (const nodeId of [undefined, "g1", "g1a", "t1", "g2", "nope"]) report({ range: "30d", nodeId });
  calendar({ nodeId: "g1" });
  assert.equal(db.prepare("SELECT total_changes() AS n").get().n, before, "statistics remain read-only");

  // 10) 解析与拼接单元：根节点不过滤、空子树恒假、组节点展开到表。
  assert.deepEqual(scopeFilter(resolveNodeScope(db, undefined)), { sql: "", params: [] });
  assert.deepEqual(scopeFilter(resolveNodeScope(db, "g2")), { sql: " AND 1=0", params: [] });
  assert.deepEqual(scopeFilter(resolveNodeScope(db, "g1"), "t"), { sql: " AND t.table_id IN (?,?)", params: ["t1", "t2"] });
  assert.equal(resolveNodeScope(db, " ").isRoot, true);

  // 11) schema 契约：nodeId 入参、scope 回显与 warn 文案都要在描述里。
  const def = definitions.get("tasks.statsReport");
  assert.ok(def.input.properties.nodeId, "statsReport declares nodeId");
  for (const term of ["nodeId", "scope", "node_scope_fallback", "node_scope_empty", "全部"]) {
    assert.ok(def.description.includes(term), "statsReport description mentions " + term);
  }
  assert.ok(definitions.get("tasks.activityCalendar").input.properties.nodeId, "activityCalendar declares nodeId");

  console.log("TASK STATS NODE SCOPE PASS", {
    cases: 11,
    root: rootDefault.totals.total,
    group: g1.totals.total,
    leaf: t1.totals.total,
    empty: g2.totals.total,
    fallback: bogus.scope.fallback,
    calendar: calT1.totals.total,
    readOnly: true,
  });
} finally {
  db.close();
}
