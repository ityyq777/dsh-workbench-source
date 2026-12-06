/**
 * 联系人域结构迁移回归：老库缺列时按 PRAGMA 形状补齐，旧数据不丢，重复执行幂等。
 *
 * fixture 只造旧形状的 contact 表（当前声明里有 rev，老库没有），其余表交给
 * ensureSchema 建出来。这样一条用例同时锁住「补列」与「建表」两个入口。
 * 运行：pnpm test:migrate-contacts
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
const { ensureSchema, SCHEMA_TABLES } = await import("../lib/db/db.js");

/** 旧形状：缺 rev 列，其余与当前 contact 声明一致。 */
const OLD_CONTACT_DDL = `CREATE TABLE contact (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  org TEXT NOT NULL DEFAULT '',
  title TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '',
  birthday TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  deleted_at INTEGER
)`;

function oldDb() {
  const db = new DatabaseSync(":memory:");
  db.exec(OLD_CONTACT_DDL);
  db.prepare(
    "INSERT INTO contact(id, name, org, title, note, birthday, created_at, updated_at, deleted_at) VALUES(?,?,?,?,?,?,?,?,?)",
  ).run("c1", "张三", "Acme", "工程师", "旧备注", "1990-01-01", 100, 200, null);
  return db;
}

function columnNames(db, table) {
  return db.prepare("PRAGMA table_info(" + table + ")").all().map((row) => row.name);
}

function snapshot(db) {
  return {
    columns: columnNames(db, "contact").join(","),
    rows: db.prepare("SELECT * FROM contact ORDER BY id").all(),
  };
}

test("老库缺 contact.rev：ensureSchema 自动补列，旧行原样保留并回填默认值", () => {
  const db = oldDb();
  assert.ok(!columnNames(db, "contact").includes("rev"), "fixture 必须真的缺 rev");
  assert.ok(
    SCHEMA_TABLES.find((table) => table.name === "contact").columns.some((column) => column.name === "rev"),
    "当前声明里必须仍然有 rev，否则这条用例失去意义",
  );

  ensureSchema(db);

  assert.ok(columnNames(db, "contact").includes("rev"), "rev 应被补齐");
  const row = db.prepare("SELECT * FROM contact WHERE id = ?").get("c1");
  assert.equal(row.name, "张三");
  assert.equal(row.org, "Acme");
  assert.equal(row.note, "旧备注");
  assert.equal(row.updated_at, 200, "旧值不能被结构补齐改写");
  assert.equal(row.rev, 1, "新列应回填声明的默认值");
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM contact").get().n, 1, "旧数据不能丢");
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
