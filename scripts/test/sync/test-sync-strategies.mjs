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
import { reconcileResourceTree } from "../../../packages/shell/lib/resources/sync.js";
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

// 7) 整体策略：reconcile 返回裸数组（历史事故形状）必须整表失败，且不得写本机、不得推云端
{
  const cloud = createFakeCloud();
  const db = hostDb(["node"]);
  insert(db, "node", { id: "n1", name: "本机独有", sort: 1, updated_at: 1000 });
  cloud.put("node", { id: "n2", name: "云端独有", sort: 2, updated_at: 2000, deleted_at: null, rev: 1 });
  // 曾经的写法：把合并结果当裸数组返回，引擎静默回退本机行，云端就被覆盖成「本机有什么」。
  const engine = engineFor(
    db, cloud,
    [{ name: "node", strategy: "whole", reconcile: (remoteRows, localRows) => [...localRows] }],
    ["node"],
  );
  const report = await engine.run();
  assert.equal(report.ok, false, "形状不符契约应让整轮失败，实际成功");
  assert.match(report.error, /不符合 \{ rows: SyncRow\[\] \} 契约/, "错误要指明契约与实际形状，实际 " + report.error);
  assert.ok(cloud.row("node", "n2"), "形状错时云端不得被整表覆盖，云端独有的行必须还在");
  assert.equal(cloud.count("node"), 1, "形状错时不得向云端整表推送");
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM node").get().n, 1, "形状错时不得覆盖本机整表");
}

/**
 * 资源表整表同步的收敛回归：两台设备来回同步不能把对方新增的行删掉。
 *
 * 事故现场：`reconcileResourceTree` 返回裸数组，整表策略 `Array.isArray(result?.rows)` 判否后
 * 静默回退本机行，再 `replaceRows` + `transport.full` 把「本机原来有什么」整表推上云端——
 * 另一台设备新增的行在云端被 DELETE 掉，手机端同步后消失。
 *
 * 这里直接跑真引擎与真 reconcile（不是替身），覆盖形状契约、双设备往返、删除墓碑下发。
 */
const RESOURCE_DDL =
  "CREATE TABLE resource(id TEXT PRIMARY KEY, name TEXT NOT NULL DEFAULT '', name_key TEXT NOT NULL DEFAULT '', " +
  "kind TEXT NOT NULL DEFAULT 'file', parent_id TEXT NOT NULL DEFAULT '0', path TEXT NOT NULL DEFAULT '/', " +
  "depth INTEGER NOT NULL DEFAULT 0, sort INTEGER NOT NULL DEFAULT 0, rev INTEGER NOT NULL DEFAULT 1, " +
  "updated_at INTEGER NOT NULL DEFAULT 0, deleted_at INTEGER)";

function resourceDb() {
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA_SQL);
  db.exec(RESOURCE_DDL);
  return db;
}

function resourceEngine(db, cloud, deviceId) {
  return new SyncEngine({
    db,
    domains: [{
      id: "resources",
      tables: [{ name: "resource", persistence: "persistent" }],
      sync: { tables: [{ name: "resource", strategy: "whole", reconcile: reconcileResourceTree }] },
    }],
    transport: cloud.transport,
    clock: new SyncClock(),
    userId: "owner",
    deviceId,
    epoch: "client-epoch-1",
  });
}

// 8) 资源表 reconcile 的形状契约：必须返回 { rows }，不能是裸数组
{
  const out = reconcileResourceTree(
    [{ id: "r1", name: "远端", name_key: "远端", kind: "file", parent_id: "0", sort: 0, rev: 1, updated_at: 1000 }],
    [],
  );
  assert.equal(Array.isArray(out), false, "reconcile 不能返回裸数组（整表策略会静默回退本机行）");
  assert.ok(Array.isArray(out.rows), "reconcile 必须返回 { rows: [] }");
  assert.equal(out.rows[0].id, "r1");
  assert.equal(out.rows[0].path, "/r1/", "归一化要重算 path");
}

// 9) A 新增两行 → 云端两行；B 空库同步后云端不丢、本机补齐并重算树
{
  const cloud = createFakeCloud();
  const dbA = resourceDb();
  insert(dbA, "resource", { id: "dir1", name: "资料", name_key: "资料", kind: "dir", parent_id: "0", sort: 0, updated_at: 1000 });
  insert(dbA, "resource", { id: "file1", name: "报告.txt", name_key: "报告.txt", kind: "file", parent_id: "dir1", sort: 0, updated_at: 1100 });

  const reportA = await resourceEngine(dbA, cloud, "dev-a").run();
  assert.equal(reportA.ok, true, "A 首次整表同步应成功：" + (reportA.error ?? ""));
  assert.equal(cloud.count("resource"), 2, "A 的两行都应推上云端");

  // B 是空库：曾经的 bug 会在这里把云端覆盖成空表/仅本机行，A 的数据就此消失。
  const dbB = resourceDb();
  const reportB = await resourceEngine(dbB, cloud, "dev-b").run();
  assert.equal(reportB.ok, true, "B 首次同步应成功：" + (reportB.error ?? ""));
  assert.equal(cloud.count("resource"), 2, "B 同步后云端必须仍是两行，不能被整表覆盖成空");
  assert.equal(dbB.prepare("SELECT COUNT(*) AS n FROM resource").get().n, 2, "B 应拉下两行");
  const fileB = dbB.prepare("SELECT parent_id, path, depth FROM resource WHERE id='file1'").get();
  assert.equal(fileB.parent_id, "dir1", "B 的本机行父子关系要保留");
  assert.equal(fileB.path, "/dir1/file1/", "B 的本机行 path 要按树重算");
  assert.equal(fileB.depth, 1);
}

// 10) 多轮往返不丢：B 新增后 A 再同步，双方都收敛到两行
{
  const cloud = createFakeCloud();
  const dbA = resourceDb();
  const dbB = resourceDb();
  insert(dbA, "resource", { id: "a1", name: "甲", name_key: "甲", kind: "file", parent_id: "0", sort: 0, updated_at: 1000 });
  assert.equal((await resourceEngine(dbA, cloud, "dev-a").run()).ok, true);
  assert.equal((await resourceEngine(dbB, cloud, "dev-b").run()).ok, true);

  insert(dbB, "resource", { id: "b1", name: "乙", name_key: "乙", kind: "file", parent_id: "0", sort: 1, updated_at: 2000 });
  assert.equal((await resourceEngine(dbB, cloud, "dev-b").run()).ok, true);
  assert.equal(cloud.count("resource"), 2, "B 新增的行要推上云端");

  assert.equal((await resourceEngine(dbA, cloud, "dev-a").run()).ok, true);
  assert.equal(cloud.count("resource"), 2, "A 再同步后云端仍是两行");
  assert.ok(dbA.prepare("SELECT 1 FROM resource WHERE id='b1'").get(), "A 要拉到 B 新增的行");
}

// 11) 删除要能传下去：A 打墓碑 → B 也看到删除，而不是「重新复活」
{
  const cloud = createFakeCloud();
  const dbA = resourceDb();
  const dbB = resourceDb();
  insert(dbA, "resource", { id: "x1", name: "要删的", name_key: "要删的", kind: "file", parent_id: "0", sort: 0, updated_at: 1000 });
  assert.equal((await resourceEngine(dbA, cloud, "dev-a").run()).ok, true);
  assert.equal((await resourceEngine(dbB, cloud, "dev-b").run()).ok, true);

  dbA.prepare("UPDATE resource SET deleted_at=?, rev=rev+1, updated_at=? WHERE id='x1'").run(3000, 3000);
  assert.equal((await resourceEngine(dbA, cloud, "dev-a").run()).ok, true);
  assert.equal((await resourceEngine(dbB, cloud, "dev-b").run()).ok, true);
  const gone = dbB.prepare("SELECT deleted_at FROM resource WHERE id='x1'").get();
  assert.ok(gone && gone.deleted_at, "B 的本机行应同步到墓碑");
  assert.equal(cloud.count("resource"), 1, "云端仍保留该行（墓碑计数）");
}

console.log("SYNC STRATEGIES TEST PASS：默认行级、整体策略、返回值形状校验、未知策略报错、旧 mode 兼容与只提示一次、自定义第三策略、逐表执行顺序、资源表双设备往返不丢行");
