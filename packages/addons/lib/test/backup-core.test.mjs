/**
 * 共享 backup-core 的跨插件回归测试。
 *
 * 覆盖四件事：导出→导入→再导入不翻倍、导出结果稳定、缺列取默认值、
 * 多列被忽略；另验证版本拒绝与物品导入策略校验。
 */
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { SCHEMA_SQL, createMetaHandle } from "../../../core/lib/index.js";
import { bindMeta, createSchema as createTasksSchema } from "../../tasks/lib/db/db-core.js";
import { exportTasksData, importTasksData } from "../../tasks/lib/infra/backup.js";
import { ensureSchema as ensureTagsSchema, TAG_TABLE_DDL } from "../../tags/lib/db/db.js";
import { exportTagsData, importTagsData } from "../../tags/lib/infra/backup.js";
import { ensureSchema as ensureSitesSchema } from "../../sites/lib/db/db.js";
import { exportSitesData, importSitesData } from "../../sites/lib/infra/backup.js";
import { ensureSchema as ensureStorageSchema } from "../../storage/lib/db/db.js";
import { exportStorageData, importStorageData } from "../../storage/lib/infra/backup.js";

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
  db.prepare("INSERT INTO tag(id,name,created_at,updated_at,deleted_at,rev) VALUES(?,?,?,?,NULL,1)").run("tag-work", "工作", 10, 10);
  return { db, ...eventsRecorder(), hasAddon: () => false };
}

function storageApi() {
  const db = new DatabaseSync(":memory:");
  ensureStorageSchema(db);
  for (const sql of TAG_TABLE_DDL) db.exec(sql);
  db.prepare("INSERT INTO tag(id,name,created_at,updated_at,deleted_at,rev) VALUES(?,?,?,?,NULL,1)").run("tid-tool", "工具", 10, 10);
  return { db, ...eventsRecorder(), hasAddon: () => false };
}

const tasksPayload = () => ({
  schemaVersion: 6,
  taskNodes: [],
  taskTimelines: [],
  taskTimelineLinks: [],
  taskWorkspaces: [],
  taskWorkspaceLinks: [],
  tasks: [{ id: "t1", title: "任务", status: "0", created_at: 10, updated_at: 20, deleted_at: null, rev: 1, extra_note: "忽略" }],
});

const sitesPayload = () => ({
  schemaVersion: 2,
  sites: [{ id: "s1", site_name: "站点", created_at: 10, updated_at: 20, deleted_at: null, rev: 1, extra_note: "忽略" }],
  nodes: [],
  nodeMappings: [],
  tagMappings: [],
});

const tagsPayload = () => ({
  schemaVersion: 2,
  tags: [{ id: "tg1", name: "标签", updated_at: 20, extra_note: "忽略" }],
  mappings: [],
});

const storagePayload = () => ({
  schemaVersion: 2,
  storage: [{ id: "st1", name: "物品", img_list: "[]", created_at: 10, updated_at: 20, deleted_at: null, rev: 1, extra_note: "忽略" }],
  tagMappings: [],
  tagReferences: [],
});

const CASES = [
  { name: "任务", api: tasksApi, importFn: importTasksData, exportFn: exportTasksData, payload: tasksPayload, listKey: "tasks", defaults: { description: "", difficulty: null, owner: null } },
  { name: "站点", api: sitesApi, importFn: importSitesData, exportFn: exportSitesData, payload: sitesPayload, listKey: "sites", defaults: { description: "", bindable: 1, site_link: null } },
  { name: "标签", api: tagsApi, importFn: importTagsData, exportFn: exportTagsData, payload: tagsPayload, listKey: "tags", defaults: { created_at: 20, deleted_at: null, rev: 1 } },
  { name: "物品", api: storageApi, importFn: importStorageData, exportFn: exportStorageData, payload: storagePayload, listKey: "storage", defaults: { brand: "", unit: "", img_list: "[]", deleted_at: null } },
];

function run(c, api, payload, policy = "newest") {
  return c.importFn(api, JSON.stringify(payload), { policy });
}

for (const c of CASES) {
  test(c.name + "：重复导入不翻倍，导出结果稳定", () => {
    const api = c.api();
    const first = run(c, api, c.payload());
    assert.equal(first.ok, true, c.name + " 首次导入应成功：" + JSON.stringify(first));
    const exportedOnce = c.exportFn(api);
    assert.equal(exportedOnce[c.listKey].length, 1, c.name + " 首次导入后应只有一行");

    const second = run(c, api, c.payload());
    const exportedTwice = c.exportFn(api);
    assert.equal(second.imported, 0, c.name + " 第二次导入不应再写入");
    assert.equal(exportedTwice[c.listKey].length, 1, c.name + " 第二次导入后行数不应翻倍");
    assert.deepEqual(exportedTwice, exportedOnce, c.name + " 第二次导入后导出结果应与第一次一致");
  });

  test(c.name + "：缺列取默认值，多列被忽略", () => {
    const api = c.api();
    run(c, api, c.payload());
    const row = c.exportFn(api)[c.listKey][0];
    assert.equal("extra_note" in row, false, c.name + " 不应把多余列写入数据库");
    for (const [column, value] of Object.entries(c.defaults)) {
      assert.deepEqual(row[column], value, c.name + " 缺列 " + column + " 应取默认值");
    }
  });

  test(c.name + "：导出后导入空库内容一致", () => {
    const source = c.api();
    run(c, source, c.payload());
    const exported = c.exportFn(source);
    const target = c.api();
    const report = run(c, target, exported);
    assert.equal(report.ok, true, c.name + " 空库导入应成功：" + JSON.stringify(report));
    assert.deepEqual(c.exportFn(target), exported, c.name + " 导出→导入→导出应一致");
  });

  test(c.name + "：版本不兼容被拒绝", () => {
    const api = c.api();
    const report = run(c, api, { ...c.payload(), schemaVersion: 99 });
    assert.equal(report.ok, false, c.name + " 应拒绝不兼容版本");
    assert.match(report.message, /版本/, c.name + " 应给出中文版本错误");
  });
}

test("物品导入拒绝未知策略，其余插件按 newest 处理", () => {
  const storage = storageApi();
  const rejected = run({ importFn: importStorageData, exportFn: exportStorageData }, storage, storagePayload(), "unknown");
  assert.equal(rejected.ok, false);
  assert.equal(rejected.message, "未知导入策略");

  for (const c of CASES.filter((item) => item.name !== "物品")) {
    const api = c.api();
    const report = run(c, api, c.payload(), "unknown");
    assert.equal(report.ok, true, c.name + " 未知策略应按 newest 处理");
    assert.equal(c.exportFn(api)[c.listKey].length, 1);
  }
});

test("skip 策略下已有行全部跳过", () => {
  for (const c of CASES) {
    const api = c.api();
    run(c, api, c.payload());
    const report = run(c, api, c.payload(), "skip");
    assert.equal(report.imported, 0, c.name + " skip 不应写入");
  }
});
