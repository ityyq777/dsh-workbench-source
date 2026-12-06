/**
 * 共享表结构声明与补齐的回归测试。
 *
 * 覆盖：缺列补齐（含 NOT NULL 默认值回填）、多余列忽略、已有列形状不变、
 * 索引补建、重复执行无副作用、非法声明与失败回滚。
 * 运行：node packages/addons/lib/test/schema-shared.test.mjs（pnpm test:schema-shared）。
 */

import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import {
  defineTable,
  createTableSql,
  tableColumns,
  hasColumn,
  ensureColumns,
  ensureIndexes,
  ensureTable,
} from "../backend/schema.js";

function memory() {
  return new DatabaseSync(":memory:");
}

function columnNames(db, table) {
  return tableColumns(db, table).map(function (item) {
    return item.name;
  });
}

test("缺列补齐：ALTER 追加缺列，已有 NOT NULL DEFAULT 列回填默认值", function () {
  const db = memory();
  db.exec("CREATE TABLE demo (id TEXT PRIMARY KEY, name TEXT NOT NULL)");
  db.prepare("INSERT INTO demo(id,name) VALUES(?,?)").run("a", "甲");

  const result = ensureColumns(db, "demo", [
    { name: "id", type: "TEXT", primaryKey: true },
    { name: "name", type: "TEXT", notNull: true },
    { name: "note", type: "TEXT", notNull: true, default: "" },
    { name: "score", type: "INTEGER", notNull: true, default: 0 },
  ]);

  assert.deepEqual(result.added, ["note", "score"], "只应补两列");
  assert.deepEqual(result.existing, ["id", "name"], "已存在列应原样保留");
  assert.deepEqual(columnNames(db, "demo"), ["id", "name", "note", "score"]);
  const row = db.prepare("SELECT * FROM demo WHERE id='a'").get();
  assert.equal(row.note, "", "老行应回填空串默认值");
  assert.equal(row.score, 0, "老行应回填数字默认值");
  db.close();
});

test("多余列忽略：声明里没有的列不删除、不改动", function () {
  const db = memory();
  db.exec("CREATE TABLE demo (id TEXT PRIMARY KEY, legacy TEXT)");
  db.prepare("INSERT INTO demo(id,legacy) VALUES(?,?)").run("a", "旧值");

  const result = ensureColumns(db, "demo", [
    { name: "id", type: "TEXT", primaryKey: true },
    { name: "added", type: "TEXT", default: "" },
  ]);

  assert.deepEqual(result.added, ["added"]);
  assert.deepEqual(columnNames(db, "demo"), ["id", "legacy", "added"], "多余列必须保留");
  assert.equal(db.prepare("SELECT legacy FROM demo WHERE id='a'").get().legacy, "旧值");
  db.close();
});

test("已有列形状不变：类型、NOT NULL、默认值以真实表为准", function () {
  const db = memory();
  db.exec("CREATE TABLE demo (id TEXT PRIMARY KEY, name TEXT)");

  ensureColumns(db, "demo", [
    { name: "id", type: "TEXT", primaryKey: true },
    { name: "name", type: "INTEGER", notNull: true, default: 5 },
  ]);

  const name = tableColumns(db, "demo").find(function (item) {
    return item.name === "name";
  });
  assert.equal(name.type, "TEXT", "不能因为声明不同就改列类型");
  assert.equal(name.notNull, false, "不能因为声明不同就加 NOT NULL");
  assert.equal(name.defaultValue, null, "不能因为声明不同就加默认值");
  db.close();
});

test("索引补建：完整 CREATE INDEX 可重复执行", function () {
  const db = memory();
  db.exec("CREATE TABLE demo (id TEXT PRIMARY KEY, name TEXT)");
  const indexes = [
    "CREATE INDEX IF NOT EXISTS idx_demo_name ON demo(name);",
    "CREATE UNIQUE INDEX IF NOT EXISTS uk_demo_id ON demo(id);",
  ];

  assert.equal(ensureIndexes(db, "demo", indexes), 2);
  assert.equal(ensureIndexes(db, "demo", indexes), 2, "重复执行仍然成功");
  const rows = db.prepare("SELECT name FROM sqlite_master WHERE type='index' AND tbl_name='demo' AND name NOT LIKE 'sqlite_%' ORDER BY name").all();
  assert.deepEqual(
    rows.map(function (item) {
      return item.name;
    }),
    ["idx_demo_name", "uk_demo_id"],
  );
  db.close();
});

test("索引失败直接抛错，不静默吞掉", function () {
  const db = memory();
  db.exec("CREATE TABLE demo (id TEXT PRIMARY KEY)");
  assert.throws(function () {
    ensureIndexes(db, "demo", ["CREATE INDEX idx_missing ON demo(no_such_column)"]);
  }, /建索引失败/);
  db.close();
});

test("ensureTable 幂等：建表、补列、建索引，重复执行无副作用", function () {
  const db = memory();
  const def = defineTable({
    name: "demo",
    columns: [
      { name: "id", type: "TEXT", primaryKey: true },
      { name: "name", type: "TEXT", notNull: true, default: "" },
    ],
    indexes: ["CREATE INDEX IF NOT EXISTS idx_demo_name ON demo(name)"],
  });

  const first = ensureTable(db, def);
  assert.equal(first.created, true);
  assert.deepEqual(first.added, []);
  assert.equal(first.indexes, 1);

  db.prepare("INSERT INTO demo(id,name) VALUES(?,?)").run("a", "甲");
  const second = ensureTable(db, def);
  assert.equal(second.created, false, "第二次不应重复建表");
  assert.deepEqual(second.added, [], "第二次不应再补列");
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM demo").get().n, 1, "数据必须保留");
  db.close();
});

test("ensureTable 在老表上补齐声明列并建索引", function () {
  const db = memory();
  db.exec("CREATE TABLE demo (id TEXT PRIMARY KEY)");
  const def = defineTable({
    name: "demo",
    columns: [
      { name: "id", type: "TEXT", primaryKey: true },
      { name: "flag", type: "INTEGER", notNull: true, default: 1 },
    ],
    indexes: ["CREATE INDEX IF NOT EXISTS idx_demo_flag ON demo(flag)"],
  });

  const result = ensureTable(db, def);
  assert.equal(result.created, false);
  assert.deepEqual(result.added, ["flag"]);
  assert.ok(hasColumn(db, "demo", "flag"));
  db.close();
});

test("NOT NULL 且无默认值：补列时报明确错误并回滚", function () {
  const db = memory();
  db.exec("CREATE TABLE demo (id TEXT PRIMARY KEY)");
  assert.throws(function () {
    ensureColumns(db, "demo", [
      { name: "id", type: "TEXT", primaryKey: true },
      { name: "owner", type: "TEXT", notNull: true },
    ]);
  }, /NOT NULL 但没有默认值/);
  assert.deepEqual(columnNames(db, "demo"), ["id"], "失败后不应留下半截列");
  db.close();
});

test("表不存在、声明非法时直接抛错", function () {
  const db = memory();
  assert.throws(function () {
    ensureColumns(db, "missing", [{ name: "id", type: "TEXT" }]);
  }, /不存在/);
  assert.throws(function () {
    defineTable({ name: "demo", columns: [{ name: "id" }, { name: "id" }] });
  }, /重复声明/);
  assert.throws(function () {
    defineTable({ name: "demo", columns: [{ name: "id" }], indexes: ["idx_demo"] });
  }, /完整 SQL/);
  assert.throws(function () {
    defineTable({ name: "bad name", columns: [{ name: "id" }] });
  }, /合法标识符/);
  db.close();
});

test("声明式 CREATE TABLE 包含列、默认值表达式与表级约束", function () {
  const def = defineTable({
    name: "demo",
    columns: [
      { name: "id", type: "TEXT", primaryKey: true },
      { name: "created_at", type: "INTEGER", notNull: true, defaultSql: "(unixepoch())" },
    ],
    constraints: ["UNIQUE(id)"],
  });
  const sql = createTableSql(def);
  assert.match(sql, /CREATE TABLE IF NOT EXISTS demo/);
  assert.match(sql, /\bid TEXT PRIMARY KEY/);
  assert.match(sql, /\bcreated_at INTEGER NOT NULL DEFAULT \(unixepoch\(\)\)/);
  assert.match(sql, /UNIQUE\(id\)/);
});

test("tableColumns / hasColumn 对不存在的表返回空结果", function () {
  const db = memory();
  assert.deepEqual(tableColumns(db, "nothing"), []);
  assert.equal(hasColumn(db, "nothing", "id"), false);
  db.close();
});
