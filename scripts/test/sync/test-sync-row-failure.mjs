// 失败口径回归：树表整表失败、行表逐行失败但不拦其它行、且失败必须能上报到界面。
// 背景：本机 vault_secret 停留在旧结构时，云端 19 条凭据逐行 INSERT 失败只进死信，
// 表仍被判 ok，界面显示「同步成功、没有差异」——数据其实一条都没下来。
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { SCHEMA_SQL } from "../../../packages/core/lib/schema.js";
import { SyncEngine, SyncClock } from "../../../packages/shell/lib/sync/sync.js";
import { createFakeCloud } from "../../shared/sync-fake-cloud.mjs";

function hostDb(extraSql = "") {
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA_SQL);
  if (extraSql) db.exec(extraSql);
  return db;
}

function engineFor(db, cloud, tables) {
  return new SyncEngine({
    db,
    // 域级 tables 声明持久性质，sync.tables 才不会被 persistentTableNames 的闸门挡掉。
    domains: [
      {
        id: "probe",
        tables: tables.map((it) => ({ name: it.name, persistence: "persistent" })),
        sync: { tables },
      },
    ],
    transport: cloud.transport,
    clock: new SyncClock(),
    userId: "owner",
    deviceId: "dev-a",
    epoch: "client-epoch-1",
  });
}

// ── 场景一：行表里有一行少 NOT NULL 列（就是 vault_secret.kind 那次的形态）──
// 口径：整表仍算成功、其它行照常同步，但失败行必须进 row_failures 并写进 sync_state。
{
  const db = hostDb(
    "CREATE TABLE legacy(id TEXT PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL, updated_at INTEGER NOT NULL DEFAULT 0, deleted_at INTEGER, rev INTEGER NOT NULL DEFAULT 1)",
  );
  const cloud = createFakeCloud();
  const bucket = cloud.bucket("legacy");
  bucket.set("ok1", { id: "ok1", name: "结构正常的行", kind: "login", updated_at: 2000, deleted_at: null, rev: 1 });
  // 少了 kind：线上是新结构，本机还是旧结构，INSERT 会撞 NOT NULL。
  bucket.set("bad1", { id: "bad1", name: "缺 kind 的行", updated_at: 2001, deleted_at: null, rev: 1 });

  const engine = engineFor(db, cloud, [{ name: "legacy", mode: "row" }]);
  const report = await engine.run();
  assert.equal(report.ok, true, "行级失败不应把整表/整轮判失败：" + (report.error ?? ""));
  assert.deepEqual(report.failed_tables, [], "行级失败不写 failed_tables");
  assert.equal(report.pulled, 1, "结构正常的行必须照常落库");
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM legacy").get().n, 1, "只应落进正常那一行");
  assert.equal(report.row_failures.length, 1, "失败行必须被汇总上报");
  assert.equal(report.row_failures[0].table, "legacy");
  assert.equal(report.row_failures[0].row_id, "bad1");
  assert.equal(report.row_failures[0].phase, "pull");
  assert.match(report.row_failures[0].error, /NOT NULL/i, "要带原始错误原因，否则界面只看到「失败了」");

  const status = engine.status();
  assert.equal(status.row_failures_total, 1, "/sync/status 必须能读到失败行总数");
  assert.equal(status.row_failures[0].row_id, "bad1", "/sync/status 要带明细，面板才能列出来");
  const dead = db.prepare("SELECT COUNT(*) AS n FROM sync_dead_letter WHERE table_name = 'legacy'").get().n;
  assert.ok(dead >= 1, "死信仍要留一条，便于排障");

  // 第二轮同样失败：结构没修就一直是 1 行失败，不会因为「判过 ok」被当成已解决。
  const again = await engineFor(db, cloud, [{ name: "legacy", mode: "row" }]).run();
  assert.equal(again.ok, true);
  assert.equal(again.row_failures.length, 1, "结构没修之前每轮都要如实报失败");
  db.close();
}

// ── 场景二：行表全部干净时不能误报 ──
{
  const db = hostDb(
    "CREATE TABLE clean_note(id TEXT PRIMARY KEY, title TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL DEFAULT 0, deleted_at INTEGER, rev INTEGER NOT NULL DEFAULT 1)",
  );
  const cloud = createFakeCloud();
  cloud.bucket("clean_note").set("n1", { id: "n1", title: "一切正常", updated_at: 1500, deleted_at: null, rev: 1 });
  const engine = engineFor(db, cloud, [{ name: "clean_note", mode: "row" }]);
  const report = await engine.run();
  assert.equal(report.ok, true);
  assert.deepEqual(report.row_failures, [], "干净同步不应产生失败行");
  assert.equal(engine.status().row_failures_total, 0);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM clean_note").get().n, 1);
  db.close();
}

// ── 场景三：树表任何一步出错都按整表失败（reconcile 抛错即整表失败）──
{
  const db = hostDb(
    "CREATE TABLE tree_node(id TEXT PRIMARY KEY, name TEXT NOT NULL, parent_id TEXT, path TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL DEFAULT 0, deleted_at INTEGER, rev INTEGER NOT NULL DEFAULT 1)",
  );
  const cloud = createFakeCloud();
  cloud.bucket("tree_node").set("t1", { id: "t1", name: "节点", parent_id: null, path: "节点", updated_at: 1200, deleted_at: null, rev: 1 });
  const tables = [
    {
      name: "tree_node",
      mode: "tree",
      async reconcile() {
        const err = new Error("PATH_AMBIGUOUS: 同级出现同名节点");
        err.code = "PATH_AMBIGUOUS";
        throw err;
      },
    },
  ];
  const report = await engineFor(db, cloud, tables).run();
  assert.equal(report.ok, false, "树表 reconcile 出错必须判整轮失败");
  assert.deepEqual(report.failed_tables, ["tree_node"], "树表失败要进 failed_tables，状态栏才知道是哪张表");
  assert.match(report.error ?? "", /PATH_AMBIGUOUS/, "错误原因要原样带出来");
  db.close();
}

console.log("同步失败口径回归通过：树表整表失败、行表逐行失败照常同步并汇总上报");
