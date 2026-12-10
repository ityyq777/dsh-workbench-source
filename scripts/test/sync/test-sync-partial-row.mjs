// 云端行的容错：历史脏 payload 不能让整张表同步失败。
// v3 传的是云端「当前行」，脏行可能来自早期版本（缺列、用废弃的 camelCase 列名）：
//   1. 本机有同 id 行 → 用本机行补齐缺失列，远端给了的值仍优先；
//   2. 远端带表里不存在的列 → 丢弃未知列后照常落地；
//   3. 本机没有这行且缺 NOT NULL 列 → 记死信跳过，其余行照常同步。
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { SCHEMA_SQL } from "../../../packages/core/lib/schema.js";
import { SyncEngine, SyncClock } from "../../../packages/shell/lib/sync/sync.js";
import { createFakeCloud } from "../../shared/sync-fake-cloud.mjs";

function hostDb() {
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA_SQL);
  db.exec(
    "CREATE TABLE tag_mapping(id TEXT PRIMARY KEY, item_id TEXT NOT NULL, created_at INTEGER NOT NULL, " +
      "updated_at INTEGER NOT NULL DEFAULT 0, deleted_at INTEGER, rev INTEGER NOT NULL DEFAULT 1)",
  );
  return db;
}

function run(db, cloud) {
  return new SyncEngine({
    db,
    // 未声明 persistence 的表不进同步清单，这里显式声明 persistent。
    domains: [{ id: "tags", tables: [{ name: "tag_mapping", persistence: "persistent" }], sync: { tables: [{ name: "tag_mapping", mode: "row" }] } }],
    transport: cloud.transport,
    clock: new SyncClock(),
    userId: "owner",
    deviceId: "dev-a",
    epoch: "client-epoch-1",
  }).run();
}

const db = hostDb();
const cloud = createFakeCloud();
db.prepare("INSERT INTO tag_mapping(id,item_id,created_at,updated_at,deleted_at,rev) VALUES(?,?,?,?,?,?)")
  .run("m1", "item-1", 1000, 1500, null, 1);

// 1) 云端这行缺 created_at（历史半行 payload），本机有完整行 → 补齐后落地，标题用云端的。
cloud.put("tag_mapping", { id: "m1", item_id: "item-1-改", updated_at: 2000, deleted_at: null, rev: 2 });
// 2) 云端带废弃的 camelCase 列名 → 未知列丢弃后照常落地。
cloud.put("tag_mapping", { id: "m2", item_id: "item-2", created_at: 1100, updated_at: 1100, rev: 1, createdAt: 999, updateTime: 999 });

const first = await run(db, cloud);
assert.equal(first.ok, true, "脏行不应让整张表同步失败：" + (first.error ?? ""));

const m1 = db.prepare("SELECT * FROM tag_mapping WHERE id='m1'").get();
assert.equal(m1.item_id, "item-1-改", "云端给了的列应以云端为准");
assert.equal(m1.created_at, 1000, "云端没给的 NOT NULL 列应保留本机值");

const m2 = db.prepare("SELECT * FROM tag_mapping WHERE id='m2'").get();
assert.ok(m2, "带未知列的远端行也应能落地");
const columns = db.prepare("PRAGMA table_info(tag_mapping)").all().map((c) => c.name);
assert.equal(columns.includes("createdAt"), false, "未知列不应被写进表里");

// 3) 云端有、本机没有，且缺 NOT NULL 列 → 记死信，不拖垮整表。
cloud.put("tag_mapping", { id: "ghost", item_id: "item-3", updated_at: 1200, rev: 1 });
const second = await run(db, cloud);
assert.equal(second.ok, true, "坏行不应让整张表同步失败");
assert.equal(db.prepare("SELECT 1 FROM tag_mapping WHERE id='ghost'").get(), undefined, "坏行不应被写进表里");
const dead = db.prepare("SELECT * FROM sync_dead_letter WHERE row_id='ghost'").get();
assert.ok(dead, "坏行应写进死信队列");
assert.match(dead.error, /created_at|NOT NULL/i, "死信里应记录缺列原因");

db.close();
console.log("云端脏行容错通过：缺列补本地值、未知列丢弃、坏行写死信不拖垮整表");
