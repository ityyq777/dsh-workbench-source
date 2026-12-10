// 同步策略注册表的回归：默认行级、整体策略、未知 id 报错、旧 mode 兼容、自定义第三策略、逐表顺序。
// 只走宿主 SyncEngine + 假云端（scripts/shared/sync-fake-cloud.mjs），不启动完整宿主。
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { SCHEMA_SQL } from "../../../packages/core/lib/schema.js";
import {
  SyncClock,
  SyncEngine,
  listSyncStrategies,
  registerSyncStrategy,
  resolveSyncStrategy,
  strategyIdOf,
} from "../../../packages/shell/lib/sync/sync.js";
import { emptyDelta } from "../../../packages/shell/lib/sync/sync-delta.js";
import { createFakeCloud } from "../../shared/sync-fake-cloud.mjs";

/** 每张测试表都给同一套列：id/name/parent_id/sort/updated_at/deleted_at/rev。 */
function hostDb(tables) {
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA_SQL);
  for (const name of tables) {
    db.exec(
      "CREATE TABLE " + name + "(id TEXT PRIMARY KEY, name TEXT NOT NULL DEFAULT '', parent_id TEXT, " +
        "sort INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL DEFAULT 0, deleted_at INTEGER, " +
        "rev INTEGER NOT NULL DEFAULT 1)",
    );
  }
  return db;
}

/** 域声明：tables 只声明 persistent，sync.tables 决定每张表用什么策略。 */
function domainOf(syncTables, tableNames) {
  return {
    id: "probe",
    tables: tableNames.map((name) => ({ name, persistence: "persistent" })),
    sync: { tables: syncTables },
  };
}

function engineFor(db, cloud, syncTables, tableNames = ["note"]) {
  return new SyncEngine({
    db,
    domains: [domainOf(syncTables, tableNames)],
    transport: cloud.transport,
    clock: new SyncClock(),
    userId: "owner",
    deviceId: "dev-a",
    epoch: "client-epoch-1",
  });
}

function insert(db, table, row) {
  const cols = Object.keys(row);
  db.prepare(
    "INSERT INTO " + table + "(" + cols.join(",") + ") VALUES(" + cols.map(() => "?").join(",") + ")",
  ).run(...cols.map((c) => (row[c] === undefined ? null : row[c])));
}

// 0) 注册表自带两种内置策略，重复注册与未注册都直接报错
{
  const ids = listSyncStrategies().map((s) => s.id);
  assert.deepEqual(ids.slice(0, 2), ["row", "whole"], "内置策略应是 row 与 whole，实际 " + ids.join(","));
  assert.equal(resolveSyncStrategy("row").kind, "rows");
  assert.equal(resolveSyncStrategy("whole").kind, "whole");
  assert.throws(() => resolveSyncStrategy("nope", "note"), /未知同步策略 "nope"（表 note）/);
  assert.throws(() => registerSyncStrategy({ id: "row", label: "重复", kind: "rows", run: async () => emptyDeltaOutcome() }), /重复注册/);
}

function emptyDeltaOutcome() {
  return { pushed: 0, pulled: 0, repaired: 0, failed: [], local: emptyDelta(), remote: emptyDelta() };
}

// 1) 默认策略：只写 { name } 就是行级，本地较新的行推上去、云端更新的拉下来
{
  const cloud = createFakeCloud();
  const db = hostDb(["note"]);
  insert(db, "note", { id: "local-newer", name: "本地较新", updated_at: 2000 });
  insert(db, "note", { id: "remote-newer", name: "本地较旧", updated_at: 1000 });
  cloud.put("note", { id: "remote-newer", name: "云端较新", updated_at: 3000, deleted_at: null, rev: 2 });
  const report = await engineFor(db, cloud, [{ name: "note" }]).run();
  assert.equal(report.ok, true, "默认行级同步应成功：" + (report.error ?? ""));
  assert.equal(cloud.row("note", "local-newer").name, "本地较新", "本地较新的行应推上去");
  assert.equal(db.prepare("SELECT name FROM note WHERE id='remote-newer'").get().name, "云端较新");
}

// 2) 整体策略：整表 reconcile 覆盖，统计是差异行数
{
  const cloud = createFakeCloud();
  const db = hostDb(["node"]);
  insert(db, "node", { id: "n1", name: "本地节点", sort: 1, updated_at: 1000 });
  cloud.put("node", { id: "n2", name: "云端节点", sort: 2, updated_at: 2000, deleted_at: null, rev: 1 });
  const reconcile = (remoteRows, localRows) => ({ rows: [...remoteRows, ...localRows.filter((r) => !remoteRows.some((x) => x.id === r.id))] });
  const engine = engineFor(db, cloud, [{ name: "node", strategy: "whole", reconcile }], ["node"]);
  const report = await engine.run();
  assert.equal(report.ok, true, "整体策略应成功：" + (report.error ?? ""));
  assert.equal(cloud.count("node"), 2, "整体策略应把两端行都推上云端");
  assert.ok(db.prepare("SELECT 1 FROM node WHERE id='n2'").get(), "云端独有的行应落到本机");
  const table = engine.progress.tables[0];
  assert.equal(table.strategy, "whole");
  assert.equal(table.kind, "whole");
  assert.equal(table.label, "整体", "整体策略的进度应带注册表里的显示名");
}

// 3) 未知策略 id：带表名报错，整轮失败，绝不静默降级成行级
{
  const cloud = createFakeCloud();
  const db = hostDb(["note"]);
  insert(db, "note", { id: "r1", name: "不该被同步", updated_at: 1000 });
  const report = await engineFor(db, cloud, [{ name: "note", strategy: "bogus" }]).run();
  assert.equal(report.ok, false, "未知策略应让整轮失败");
  assert.match(report.error, /未知同步策略 "bogus"（表 note）/, "错误应同时带策略 id 与表名，实际 " + report.error);
  assert.equal(cloud.count("note"), 0, "未知策略不应产生任何推送");
}

// 4) 旧 mode 兼容：tree 等价 whole、row 等价 row，只提示一次弃用
{
  const cloud = createFakeCloud();
  const db = hostDb(["note", "node"]);
  insert(db, "note", { id: "r1", name: "行级旧写法", updated_at: 1000 });
  insert(db, "node", { id: "n1", name: "树旧写法", sort: 1, updated_at: 1000 });
  // 相同 id 只能留一行（云端优先），否则二次同步会撞主键。
  const reconcile = (remoteRows, localRows) => {
    const byId = new Map(remoteRows.map((row) => [row.id, row]));
    for (const row of localRows) if (!byId.has(row.id)) byId.set(row.id, row);
    return { rows: [...byId.values()] };
  };
  const warnings = [];
  const orig = console.warn;
  console.warn = (...args) => warnings.push(args.join(" "));
  try {
    const engine = engineFor(
      db, cloud,
      [{ name: "note", mode: "row" }, { name: "node", mode: "tree", reconcile }],
      ["note", "node"],
    );
    const first = await engine.run();
    const second = await engine.run();
    assert.equal(first.ok, true, "旧 mode 声明应仍能同步：" + (first.error ?? ""));
    assert.equal(second.ok, true);
  } finally {
    console.warn = orig;
  }
  assert.equal(cloud.count("note"), 1, "旧 row 应照常推上去");
  assert.ok(cloud.row("node", "n1"), "旧 tree 应按整体策略整表推上去");
  assert.equal(warnings.length, 2, "两张表各提示一次弃用，实际 " + JSON.stringify(warnings));
  assert.match(warnings[0], /已弃用的 mode/, "弃用提示应说清 mode 已弃用");
  // 直接验证归一：strategy 优先，tree 是 whole 的别名（提示已在上面收走，这里再兜一层）
  console.warn = () => {};
  try {
    assert.equal(strategyIdOf({ name: "t", mode: "tree" }), "whole");
    assert.equal(strategyIdOf({ name: "t", mode: "row" }), "row");
    assert.equal(strategyIdOf({ name: "t" }), "row");
    assert.equal(strategyIdOf({ name: "t", strategy: "whole", mode: "row" }), "whole");
  } finally {
    console.warn = orig;
  }
}

// 5) 自定义第三策略：只注册 + 表写 id，不动 run() 就会被执行并出现在进度里
{
  const cloud = createFakeCloud();
  const db = hostDb(["m_mirror"]);
  let runs = 0;
  registerSyncStrategy({
    id: "mirror",
    label: "镜像",
    kind: "rows",
    requires(binding) {
      if (!binding.table.name.startsWith("m_")) throw new Error("mirror 只接受 m_ 前缀表：" + binding.table.name);
    },
    async run(ctx) {
      runs += 1;
      assert.equal(ctx.table, "m_mirror");
      await ctx.remoteSummary(ctx.table);
      return { pushed: 0, pulled: 0, repaired: 0, failed: [], local: emptyDelta(), remote: emptyDelta() };
    },
  });
  const engine = engineFor(db, cloud, [{ name: "m_mirror", strategy: "mirror" }], ["m_mirror"]);
  const report = await engine.run();
  assert.equal(report.ok, true, "自定义策略应被引擎执行：" + (report.error ?? ""));
  assert.equal(runs, 1, "自定义策略应只执行一次");
  const table = engine.progress.tables[0];
  assert.equal(table.strategy, "mirror");
  assert.equal(table.kind, "rows");
  assert.equal(table.label, "镜像", "进度要带自定义策略的显示名");
  // requires 校验在建清单时生效，错误带表名
  const bad = await engineFor(hostDb(["other"]), cloud, [{ name: "other", strategy: "mirror" }], ["other"]).run();
  assert.equal(bad.ok, false);
  assert.match(bad.error, /mirror 只接受 m_ 前缀表：other/);
}

// 6) 执行顺序 = 表清单顺序：不再 tree-first，自定义策略也在原位执行
{
  const cloud = createFakeCloud();
  const db = hostDb(["a", "b", "c", "d"]);
  const order = [];
  registerSyncStrategy({
    id: "probe",
    label: "探针",
    kind: "rows",
    async run(ctx) {
      order.push(ctx.table);
      return { pushed: 0, pulled: 0, repaired: 0, failed: [], local: emptyDelta(), remote: emptyDelta() };
    },
  });
  const reconcile = (remoteRows, localRows) => ({ rows: [...localRows, ...remoteRows] });
  const engine = engineFor(
    db, cloud,
    [
      { name: "a", strategy: "probe" },
      { name: "b" },
      { name: "c", strategy: "whole", reconcile },
      { name: "d", strategy: "probe" },
    ],
    ["a", "b", "c", "d"],
  );
  const report = await engine.run();
  assert.equal(report.ok, true, "顺序用例应成功：" + (report.error ?? ""));
  assert.deepEqual(order, ["a", "d"], "探针表应按声明顺序执行");
  assert.deepEqual(engine.progress.tables.map((t) => t.name), ["a", "b", "c", "d"], "进度表顺序应等于清单顺序");
  assert.deepEqual(engine.progress.tables.map((t) => t.strategy), ["probe", "row", "whole", "probe"]);
}

console.log("SYNC STRATEGIES TEST PASS：默认行级、整体策略、未知策略报错、旧 mode 兼容与只提示一次、自定义第三策略、逐表执行顺序");
