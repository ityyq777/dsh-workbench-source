/**
 * 日历域结构迁移回归：老库缺列时按 PRAGMA 形状补齐，旧数据不丢，重复执行幂等。
 *
 * fixture 只造旧形状的 calendar_event 表（当前声明里有 status，老库没有），
 * 日历等其余表交给 ensureSchema 建出来。
 * 运行：pnpm test:migrate-calendar
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
const { ensureSchema, SCHEMA_TABLES } = await import("../lib/db/db.js");

/** 旧形状：缺 status 列，其余与当前 calendar_event 声明一致。 */
const OLD_EVENT_DDL = `CREATE TABLE calendar_event (
  id TEXT PRIMARY KEY,
  calendar_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  start_at INTEGER NOT NULL,
  end_at INTEGER NOT NULL,
  all_day INTEGER NOT NULL DEFAULT 0,
  tz TEXT NOT NULL DEFAULT 'Asia/Shanghai',
  rrule TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  deleted_at INTEGER,
  rev INTEGER NOT NULL DEFAULT 1
)`;

function oldDb() {
  const db = new DatabaseSync(":memory:");
  db.exec(OLD_EVENT_DDL);
  db.prepare(
    "INSERT INTO calendar_event(id, calendar_id, title, description, location, start_at, end_at, all_day, tz, rrule, created_at, updated_at, deleted_at, rev) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
  ).run("e1", "cal1", "周会", "旧描述", "会议室", 1000, 2000, 0, "Asia/Shanghai", "", 100, 200, null, 3);
  return db;
}

function columnNames(db, table) {
  return db.prepare("PRAGMA table_info(" + table + ")").all().map((row) => row.name);
}

function snapshot(db) {
  return {
    columns: columnNames(db, "calendar_event").join(","),
    rows: db.prepare("SELECT * FROM calendar_event ORDER BY id").all(),
  };
}

test("老库缺 calendar_event.status：ensureSchema 自动补列，旧行原样保留并回填默认值", () => {
  const db = oldDb();
  assert.ok(!columnNames(db, "calendar_event").includes("status"), "fixture 必须真的缺 status");
  assert.ok(
    SCHEMA_TABLES.find((table) => table.name === "calendar_event").columns.some((column) => column.name === "status"),
    "当前声明里必须仍然有 status，否则这条用例失去意义",
  );

  ensureSchema(db);

  assert.ok(columnNames(db, "calendar_event").includes("status"), "status 应被补齐");
  const row = db.prepare("SELECT * FROM calendar_event WHERE id = ?").get("e1");
  assert.equal(row.title, "周会");
  assert.equal(row.start_at, 1000);
  assert.equal(row.rev, 3, "旧值不能被结构补齐改写");
  assert.equal(row.status, "confirmed", "新列应回填声明的默认值");
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM calendar_event").get().n, 1, "旧数据不能丢");
  db.close();
});

test("补列幂等：第二次执行 ensureSchema 不改列、不动数据", () => {
  const db = oldDb();
  ensureSchema(db);
  const before = snapshot(db);

  ensureSchema(db);

  assert.deepEqual(snapshot(db), before, "重复执行不应重复加列或改写行");
  db.close();
});
