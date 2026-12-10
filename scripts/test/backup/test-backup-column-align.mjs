/**
 * 备份导入的列对齐与结构化回执测试。
 *
 * 覆盖三种形态：备份多列（本机没有，丢弃）、备份少列（本机有，补齐本机默认值）、
 * 值类型不兼容（拒绝该行但其余照常导入）；另验证主键与 updated_at 必须保留、
 * schemaVersion 高于本机时整批拒绝且零写入，以及四域回执字段齐全。
 */
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { SCHEMA_SQL, createMetaHandle } from "../../../packages/core/lib/index.js";
import { bindMeta, createSchema as createTasksSchema } from "../../../packages/addons/tasks/lib/db/db-core.js";
import { exportTasksData, importTasksData } from "../../../packages/addons/tasks/lib/infra/backup.js";
import { TABLES as TASKS_TABLES } from "../../../packages/addons/tasks/lib/infra/backup-hooks.js";
import { ensureSchema as ensureTagsSchema, TAG_TABLE_DDL } from "../../../packages/addons/tags/lib/db/db.js";
import { exportTagsData, importTagsData } from "../../../packages/addons/tags/lib/infra/backup.js";
import { ensureSchema as ensureSitesSchema } from "../../../packages/addons/sites/lib/db/db.js";
import { importSitesData } from "../../../packages/addons/sites/lib/infra/backup.js";
import { ensureSchema as ensureStorageSchema } from "../../../packages/addons/storage/lib/db/db.js";
import { importStorageData } from "../../../packages/addons/storage/lib/infra/backup.js";
import { tableAlignment, alignRow } from "../../../packages/addons/lib/backend/backup-core.js";

function eventsRecorder() {
  const events = [];
  return { events, emit: (event, data) => events.push([event, data]) };
}

function tasksApi() {
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA_SQL);
  bindMeta(db, createMetaHandle(db, "wb-addon-tasks"));
  createTasksSchema(db);
  return { db, ...eventsRecorder(), hasDomain: () => false };
}

function tagsApi() {
  const db = new DatabaseSync(":memory:");
  ensureTagsSchema(db, () => {});
  return { db, ...eventsRecorder() };
}

function sitesApi() {
  const db = new DatabaseSync(":memory:");
  ensureSitesSchema(db);
  for (const sql of TAG_TABLE_DDL) db.exec(sql);
  return { db, ...eventsRecorder(), hasAddon: () => false };
}

function storageApi() {
  const db = new DatabaseSync(":memory:");
  ensureStorageSchema(db);
  for (const sql of TAG_TABLE_DDL) db.exec(sql);
  return { db, ...eventsRecorder(), hasAddon: () => false };
}

const taskSpec = () => TASKS_TABLES.find((table) => table.table === "task");
const taskDeclared = (extra = []) => ({ ...taskSpec(), columns: [...taskSpec().columns, ...extra] });

/** 按对齐计划造一行合法值：主键、updated_at 与 NOT NULL 列都给值。 */
function sampleRow(alignment) {
  const row = { id: "t1", updated_at: 20, created_at: 10 };
  for (const column of alignment.writeColumns) {
    if (row[column] !== undefined) continue;
    const meta = alignment.localByName.get(column);
    const numeric = /INT|REAL|NUM|DEC|FLOA|DOUB/.test(String(meta.type || ""));
    row[column] = meta.notNull ? (numeric ? 0 : "") : null;
  }
  return row;
}

test("列对齐：备份多出的列丢弃，主键与 updated_at 保留", () => {
  const db = tasksApi().db;
  const alignment = tableAlignment(db, taskDeclared(["legacy_note"]));
  assert.deepEqual(alignment.skippedColumns, ["task.legacy_note"]);
  assert.deepEqual(alignment.filledColumns, []);
  assert.ok(alignment.writeColumns.includes("id"));
  assert.ok(alignment.writeColumns.includes("updated_at"));
  assert.ok(!alignment.writeColumns.includes("legacy_note"));

  const row = { ...sampleRow(alignment), legacy_note: "旧字段" };
  const aligned = alignRow(alignment, row, row);
  assert.equal(aligned.ok, true);
  assert.ok(aligned.columns.includes("id"));
  assert.ok(aligned.columns.includes("updated_at"));
  assert.ok(!aligned.columns.includes("legacy_note"));
  assert.equal(aligned.values.legacy_note, undefined);
});

test("列对齐：本机新增的列从备份行透传，缺失值交给本机默认值", () => {
  const api = tasksApi();
  api.db.exec("ALTER TABLE task ADD COLUMN local_note TEXT");
  api.db.exec("ALTER TABLE task ADD COLUMN local_seen INTEGER NOT NULL DEFAULT 7");
  const alignment = tableAlignment(api.db, taskSpec());
  assert.deepEqual(alignment.filledColumns, ["task.local_note", "task.local_seen"]);

  const base = sampleRow(alignment);
  const carried = alignRow(alignment, { ...base, local_note: "本地备注" }, { ...base, local_note: "本地备注", local_seen: 9 });
  assert.equal(carried.ok, true);
  assert.equal(carried.values.local_note, "本地备注");
  assert.equal(carried.values.local_seen, 9);

  // 备份没带这两列时不写它们，NOT NULL DEFAULT 由 SQLite 补上
  const absent = alignRow(alignment, base, base);
  assert.equal(absent.ok, true);
  assert.ok(!absent.columns.includes("local_note"));
  assert.ok(!absent.columns.includes("local_seen"));
});

test("列对齐：本机缺 updated_at 或主键列时整表拒绝", () => {
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE t(id TEXT PRIMARY KEY, title TEXT)");
  assert.throws(() => tableAlignment(db, { table: "t", columns: ["id", "title", "updated_at"] }), /updated_at/);
  const noId = new DatabaseSync(":memory:");
  noId.exec("CREATE TABLE t(title TEXT, updated_at INTEGER)");
  assert.throws(() => tableAlignment(noId, { table: "t", columns: ["id", "title", "updated_at"] }), /主键/);
  assert.throws(() => tableAlignment(db, { table: "missing", columns: ["id", "updated_at"] }), /本机缺少表/);
});

test("列对齐：类型不兼容的值被拒绝，主键与 updated_at 缺失也被拒绝", () => {
  const alignment = tableAlignment(tasksApi().db, taskSpec());
  const base = sampleRow(alignment);

  const badText = alignRow(alignment, { ...base, priority: "不是数字" }, {});
  assert.equal(badText.ok, false);
  assert.match(badText.reason, /数值列/);

  const badObject = alignRow(alignment, { ...base, owner: { name: "张三" } }, {});
  assert.equal(badObject.ok, false);
  assert.match(badObject.reason, /类型不兼容/);

  const missingStamp = alignRow(alignment, { ...base, updated_at: undefined }, {});
  assert.equal(missingStamp.ok, false);
  assert.match(missingStamp.reason, /updated_at/);

  const missingId = alignRow(alignment, { ...base, id: "" }, {});
  assert.equal(missingId.ok, false);
  assert.match(missingId.reason, /id/);
});

const tagsPayload = () => ({
  schemaVersion: 2,
  tags: [{ id: "tg1", name: "标签", updated_at: 20, extra_note: "旧字段" }],
  mappings: [],
});

test("标签：本机少列（旧库没有 rev）时丢弃该列并在回执里可见", () => {
  const api = tagsApi();
  api.db.exec("ALTER TABLE tag DROP COLUMN rev");
  const report = importTagsData(api, JSON.stringify(tagsPayload()), { policy: "newest" });
  assert.equal(report.ok, true);
  assert.equal(report.imported, 1);
  assert.deepEqual(report.skippedColumns, ["tag.rev"]);
  assert.deepEqual(report.filledColumns, []);
  assert.deepEqual(report.rejectedRows, []);
  assert.match(report.message, /丢弃/);
  assert.match(report.message, /tag\.rev/);
  const exported = exportTagsData(api);
  assert.equal("rev" in exported.tags[0], false);
  assert.equal(exported.tags[0].name, "标签");
});

function tasksPayload(rows) {
  return {
    schemaVersion: 6,
    taskNodes: [],
    taskTimelines: [],
    taskTimelineLinks: [],
    taskWorkspaces: [],
    taskWorkspaceLinks: [],
    tasks: rows,
  };
}

test("任务：本机多列时补齐列，值取本机默认值且回执可见", () => {
  const api = tasksApi();
  api.db.exec("ALTER TABLE task ADD COLUMN local_note TEXT");
  const report = importTasksData(api, JSON.stringify(tasksPayload([{ id: "t1", title: "任务", status: "0", created_at: 10, updated_at: 20, rev: 1 }])), { policy: "newest" });
  assert.equal(report.ok, true);
  assert.equal(report.imported, 1);
  assert.deepEqual(report.skippedColumns, []);
  assert.deepEqual(report.filledColumns, ["task.local_note"]);
  assert.match(report.message, /补齐/);
  const exported = exportTasksData(api);
  assert.equal(exported.tasks[0].local_note, null);
});

test("任务：类型不兼容的行被拒绝，其余行照常导入且回执列出原因", () => {
  const api = tasksApi();
  api.db.exec("ALTER TABLE task ADD COLUMN local_flag INTEGER");
  const rows = [
    { id: "t1", title: "好行", status: "0", created_at: 10, updated_at: 20, rev: 1 },
    { id: "t2", title: "坏行", status: "0", created_at: 10, updated_at: 20, rev: 1, local_flag: "不是数字" },
  ];
  const report = importTasksData(api, JSON.stringify(tasksPayload(rows)), { policy: "newest" });
  assert.equal(report.ok, false);
  assert.equal(report.imported, 1);
  assert.equal(report.failed, 1);
  assert.equal(report.rejectedRows.length, 1);
  assert.equal(report.rejectedRows[0].table, "task");
  assert.equal(report.rejectedRows[0].id, "t2");
  assert.match(report.rejectedRows[0].reason, /数值列/);
  assert.match(report.message, /拒绝/);
  const ids = api.db.prepare("SELECT id FROM task ORDER BY id").all().map((row) => row.id);
  assert.deepEqual(ids, ["t1"]);
});

test("schemaVersion 高于本机：四域整批拒绝、提示升级、零写入", () => {
  const cases = [
    { label: "任务", api: tasksApi, payload: { ...tasksPayload([{ id: "t1", title: "任务", status: "0", created_at: 10, updated_at: 20, rev: 1 }]), schemaVersion: 7 }, importFn: importTasksData, table: "task" },
    { label: "站点", api: sitesApi, payload: { schemaVersion: 3, sites: [{ id: "s1", site_name: "站点", created_at: 10, updated_at: 20, rev: 1 }], nodes: [], nodeMappings: [], tagMappings: [] }, importFn: importSitesData, table: "site" },
    { label: "标签", api: tagsApi, payload: { ...tagsPayload(), schemaVersion: 3 }, importFn: importTagsData, table: "tag" },
    { label: "物品", api: storageApi, payload: { schemaVersion: 3, storage: [{ id: "st1", name: "物品", created_at: 10, updated_at: 20, rev: 1 }], tagMappings: [], tagReferences: [] }, importFn: importStorageData, table: "storage" },
  ];
  for (const c of cases) {
    const api = c.api();
    const report = c.importFn(api, JSON.stringify(c.payload), { policy: "newest" });
    assert.equal(report.ok, false, c.label + " 应拒绝");
    assert.match(report.message, /版本/, c.label + " 应说明版本");
    assert.match(report.message, /升级/, c.label + " 应提示升级插件");
    const count = api.db.prepare("SELECT COUNT(*) AS n FROM " + c.table).get().n;
    assert.equal(count, 0, c.label + " 不得写一半");
  }
});

test("回执字段恒定：成功回执始终带三个对齐数组", () => {
  const api = tagsApi();
  const report = importTagsData(api, JSON.stringify(tagsPayload()), { policy: "newest" });
  assert.equal(report.ok, true);
  assert.ok(Array.isArray(report.skippedColumns));
  assert.ok(Array.isArray(report.filledColumns));
  assert.ok(Array.isArray(report.rejectedRows));
  assert.equal(typeof report.imported, "number");
  assert.equal(typeof report.skipped, "number");
  assert.equal(typeof report.failed, "number");
});
