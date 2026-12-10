// 工作区关联（task_workspace_link）同步回归。
// 背景：宿主 normalizeIncoming 传的是上下文 {db,row,local}，而本插件把入参当行解析，
// 于是每一行关联都抛 WORKSPACE_LINK_INVALID：云端 573 条关联一条也落不了地，
// 本机工作区与任务都在，只有「谁挂在哪」永远为空，死信面板被刷满。
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { SCHEMA_SQL } from "../../../packages/core/lib/schema.js";
import { SyncEngine, SyncClock } from "../../../packages/shell/lib/sync/sync.js";
import { WORKSPACE_DDL } from "../../../packages/addons/tasks/lib/db/workspace-schema.js";
import { taskSync } from "../../../packages/addons/tasks/lib/infra/sync.js";
import { createFakeCloud } from "../../shared/sync-fake-cloud.mjs";

// 只挑与关联有关的两张表，避免把任务树的整表收敛卷进来。
const LINK_TABLES = taskSync.tables.filter((it) => it.name === "task_workspace" || it.name === "task_workspace_link");

function hostDb() {
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA_SQL);
  for (const sql of WORKSPACE_DDL) db.exec(sql);
  return db;
}

function engineFor(db, cloud) {
  return new SyncEngine({
    // 域级 tables 声明持久性质，sync.tables 才不会被 persistentTableNames 的闸门挡掉。
    domains: [{ id: "tasks", tables: LINK_TABLES.map((it) => ({ name: it.name, persistence: "persistent" })), sync: { tables: LINK_TABLES } }],
    transport: cloud.transport,
    db,
    clock: new SyncClock(),
    userId: "owner",
    deviceId: "dev-a",
    epoch: "client-epoch-1",
  });
}

const WS = "01a1c98a-5bb8-7942-8611-c9b1f7ef2259";
const TASK = "01a245d3-e7ae-741b-af7d-0eac27749a1d";

// ── 场景一：合法的关联行必须原样落库（这就是云端 573 行的形态）──
{
  const db = hostDb();
  const cloud = createFakeCloud();
  const bucket = cloud.bucket("task_workspace_link");
  const id = WS + ":" + TASK;
  bucket.set(id, { id, workspace_id: WS, task_id: TASK, created_at: 1796467845038, updated_at: 1796467845038, deleted_at: null, rev: 1 });

  const report = await engineFor(db, cloud).run();
  assert.equal(report.ok, true, "关联表同步失败：" + (report.error ?? ""));
  assert.deepEqual(report.row_failures, [], "合法关联不该产生失败行：" + JSON.stringify(report.row_failures));
  const row = db.prepare("SELECT workspace_id, task_id, deleted_at FROM task_workspace_link WHERE id = ?").get(id);
  assert.ok(row, "关联行必须落进本机表");
  assert.equal(row.workspace_id, WS);
  assert.equal(row.task_id, TASK);
  assert.equal(row.deleted_at, null);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM sync_dead_letter WHERE table_name = 'task_workspace_link'").get().n, 0, "合法行不能进死信");
  db.close();
}

// ── 场景二：缺 task_id 的脏行仍然要被拒，而且要在失败行里如实上报 ──
{
  const db = hostDb();
  const cloud = createFakeCloud();
  cloud.bucket("task_workspace_link").set("bad-link", { id: "bad-link", workspace_id: WS, created_at: 1796467845038, updated_at: 1796467845038, deleted_at: null, rev: 1 });

  const report = await engineFor(db, cloud).run();
  assert.equal(report.ok, true, "行级失败不升级成整表失败");
  assert.deepEqual(report.failed_tables, []);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM task_workspace_link").get().n, 0, "脏行不能落库");
  assert.equal(report.row_failures.length, 1, "脏行必须被汇总上报，不能静默");
  assert.equal(report.row_failures[0].table, "task_workspace_link");
  assert.equal(report.row_failures[0].row_id, "bad-link");
  assert.match(report.row_failures[0].error, /WORKSPACE_LINK_INVALID/, "错误原因要带业务码，便于定位");
  db.close();
}

// ── 场景三：id 与 workspace_id + ":" + task_id 不一致的行同样拒绝 ──
{
  const db = hostDb();
  const cloud = createFakeCloud();
  cloud.bucket("task_workspace_link").set("wrong-id", { id: "wrong-id", workspace_id: WS, task_id: TASK, created_at: 1, updated_at: 1, deleted_at: null, rev: 1 });

  const report = await engineFor(db, cloud).run();
  assert.equal(report.row_failures.length, 1);
  assert.match(report.row_failures[0].error, /WORKSPACE_LINK_ID_MISMATCH/);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM task_workspace_link").get().n, 0);
  db.close();
}

console.log("task_workspace_link 同步回归通过：合法行落库、缺字段与 id 不一致的行仍被拒且如实上报。");
