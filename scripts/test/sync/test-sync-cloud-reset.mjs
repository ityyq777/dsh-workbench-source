// 云端被清空后，宿主必须把本机数据重新传上去。
// v3（当前状态对比）没有位点可依赖：每轮都拿「云端摘要」与「本地整行」对一遍，
// 云端空了自然全部视为「本地有、云端没有」而重传，不存在「以为同步过了」的静默缺口。
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { SCHEMA_SQL } from "../../../packages/core/lib/schema.js";
import { SyncEngine, SyncClock } from "../../../packages/shell/lib/sync/sync.js";
import { createFakeCloud } from "../../shared/sync-fake-cloud.mjs";

function hostDb() {
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA_SQL);
  db.exec(
    "CREATE TABLE note(id TEXT PRIMARY KEY, title TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL DEFAULT 0, deleted_at INTEGER, rev INTEGER NOT NULL DEFAULT 1)",
  );
  return db;
}

function engineFor(db, cloud) {
  // 0.29 起「未声明 persistence 的表一律不进同步」，测试域也要显式声明 persistent。
const binding = { domainId: "notes", table: { name: "note", mode: "row", persistence: "persistent" } };
  return new SyncEngine({
    db,
    domains: [{ id: "notes", tables: [binding.table], sync: { tables: [binding.table] } }],
    transport: cloud.transport,
    clock: new SyncClock(),
    userId: "owner",
    deviceId: "dev-a",
    epoch: "client-epoch-1",
  });
}

const db = hostDb();
const cloud = createFakeCloud();
const insert = db.prepare("INSERT INTO note(id,title,updated_at,deleted_at,rev) VALUES(?,?,?,?,?)");
insert.run("n1", "第一条", 1000, null, 1);
insert.run("n2", "第二条", 1001, null, 1);
insert.run("n3", "第三条（已删）", 1002, 1002, 2);

// 第一轮：本机三行全部进入云端。
const first = await engineFor(db, cloud).run();
assert.equal(first.ok, true, "首轮同步应成功：" + (first.error ?? ""));
assert.equal(first.pushed, 3, "首轮应推送三行");
assert.equal(first.pulled, 0, "云端为空时没有可拉取的行");
assert.equal(cloud.count("note"), 3, "云端应有三行");
assert.equal(cloud.row("note", "n3").deleted_at, 1002, "墓碑也要推上去");

// 第二轮：本地与云端完全一致，应当什么都不做（不会每轮重推整表）。
const second = await engineFor(db, cloud).run();
assert.equal(second.ok, true);
assert.equal(second.pushed, 0, "无变化时不应重复推送");
assert.equal(second.pulled, 0, "无变化时不应重复拉取");

// 云端被清空（换实例、手工清库都长这样）：对比模型下一轮自动全量补回。
cloud.clear();
const third = await engineFor(db, cloud).run();
assert.equal(third.ok, true, "云端清空后同步仍应成功：" + (third.error ?? ""));
assert.deepEqual(third.failed_tables, [], "不应有失败的表");
assert.equal(cloud.count("note"), 3, "云端应重新拿到三行");
assert.equal(cloud.row("note", "n1").title, "第一条", "行内容应完整重传");
assert.equal(cloud.row("note", "n3").deleted_at, 1002, "墓碑应完整重传");
assert.equal(db.prepare("SELECT COUNT(*) AS n FROM conflict_shadow").get().n, 0, "重传不应产生冲突留档");

// 清空后第三轮仍然幂等。
const fourth = await engineFor(db, cloud).run();
assert.equal(fourth.pushed, 0, "补齐之后不应再推");
assert.equal(fourth.pulled, 0, "补齐之后不应再拉");

db.close();
console.log("云端清空后按当前状态对比自动全量重传通过：无位点、无版本冲突、墓碑保留");
