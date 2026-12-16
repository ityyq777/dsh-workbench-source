/**
 * 备份导入导出「迁移前特性化基线」。
 *
 * 本文件在共享 backup-core 落地之前编写：固定数据库与固定输入，逐字节记录
 * tasks / sites / tags / storage 四份手写实现的导出形状、导入回执、二次导入结果。
 *
 * 基线共修订过一次：共享 backup-core 增加「按本机结构做列对齐」后，成功回执
 * 恒定带上 skippedColumns / filledColumns / rejectedRows 三个数组（迁移前的基线
 * 里没有这三个字段），版本过低的拒绝文案也从「版本不兼容：需要 1 到 6」改成
 * 「版本 0 过低（本机支持 1–6），请用当前版本重新导出后再导入」。除此以外
 * 导出形状、导入计数、二次导入结果逐字节未变，diff 只有新增字段与上述文案。
 * 之后再改回执形状必须重新说明理由；生成命令：
 *
 *   node packages/addons/lib/test/backup-snapshot.test.mjs --write
 *   node packages/addons/lib/test/backup-snapshot.test.mjs
 *
 * 固定 Date.now 是为了让「缺列回退到当前时间」的分支也可复现。
 */
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { SCHEMA_SQL, createMetaHandle } from "../../../core/lib/index.js";
import { bindClock as bindTasksClock, bindMeta, createSchema as createTasksSchema } from "../../tasks/lib/db/db-core.js";
import { exportTasksData, importTasksData } from "../../tasks/lib/infra/backup.js";
import { bindClock as bindTagsClock, ensureSchema as ensureTagsSchema, TAG_TABLE_DDL } from "../../tags/lib/db/db.js";
import { exportTagsData, importTagsData } from "../../tags/lib/infra/backup.js";
import { bindClock as bindSitesClock, ensureSchema as ensureSitesSchema } from "../../sites/lib/db/db.js";
import { exportSitesData, importSitesData } from "../../sites/lib/infra/backup.js";
import { bindClock as bindStorageClock, ensureSchema as ensureStorageSchema } from "../../storage/lib/db/db.js";
import { exportStorageData, importStorageData } from "../../storage/lib/infra/backup.js";

const FIXED_NOW = 1765000000000;
const realNow = Date.now;
Date.now = () => FIXED_NOW;
// 备份行级映射改走各域注入的单调时钟；夹具把时钟同样钉在 FIXED_NOW，
// 缺列时间戳才与迁移前基线（Date.now 恒返回同一值）一致。
bindTasksClock(() => FIXED_NOW);
bindSitesClock(() => FIXED_NOW);
bindTagsClock(() => FIXED_NOW);
bindStorageClock(() => FIXED_NOW);

const here = dirname(fileURLToPath(import.meta.url));
const goldenPath = join(here, "fixtures", "backup-snapshot.golden.json");

/** 稳定序列化：对象键排序，数组保持顺序；undefined 按 JSON 语义丢弃。 */
function stable(value) {
  return JSON.stringify(sortKeys(JSON.parse(JSON.stringify(value))), null, 2);
}
function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (!value || typeof value !== "object") return value;
  const out = {};
  for (const key of Object.keys(value).sort()) out[key] = sortKeys(value[key]);
  return out;
}

function eventsRecorder() {
  const events = [];
  return { events, emit: (event, data) => events.push([event, data === undefined ? null : data]) };
}

function tasksApi() {
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA_SQL);
  bindMeta(db, createMetaHandle(db, "wb-addon-tasks"));
  createTasksSchema(db);
  const rec = eventsRecorder();
  return { db, emit: rec.emit, events: rec.events, hasDomain: () => false };
}

function tagsApi() {
  const db = new DatabaseSync(":memory:");
  ensureTagsSchema(db, () => {});
  const rec = eventsRecorder();
  return { db, emit: rec.emit, events: rec.events };
}

function sitesApi() {
  const db = new DatabaseSync(":memory:");
  ensureSitesSchema(db);
  for (const sql of TAG_TABLE_DDL) db.exec(sql);
  db.prepare("INSERT INTO tag(id,name,created_at,updated_at,deleted_at,rev) VALUES(?,?,?,?,NULL,1)")
    .run("tag-work", "工作", 10, 10);
  const rec = eventsRecorder();
  return { db, emit: rec.emit, events: rec.events, hasAddon: () => false };
}

function storageApi() {
  const db = new DatabaseSync(":memory:");
  ensureStorageSchema(db);
  for (const sql of TAG_TABLE_DDL) db.exec(sql);
  db.prepare("INSERT INTO tag(id,name,created_at,updated_at,deleted_at,rev) VALUES(?,?,?,?,NULL,1)")
    .run("tid-tool", "工具", 10, 10);
  const rec = eventsRecorder();
  return { db, emit: rec.emit, events: rec.events, hasAddon: () => false };
}

function run(importFn, exportFn, api, payload, policy) {
  const report = importFn(api, typeof payload === "string" ? payload : JSON.stringify(payload), { policy });
  const exported = exportFn(api);
  return { events: api.events.splice(0), report, exported };
}

// ---------------------------------------------------------------- tasks
function tasksScenario() {
  const payload = {
    schemaVersion: 6,
    taskDeps: [{ id: "dep-1" }],
    configSchemes: [{ id: "ignored" }],
    timelineMigrationRecords: [{ k: "task_timeline_migration:alpha", v: '{"migrationVersion":1}' }],
    taskNodes: [
      { id: "n2", name: "子目录", description: "缺省字段", type: null, parent_id: "n1", path: "/n1/n2", sort: 2, depth: 1, created_at: 101, updated_at: 201, rev: 2, extra_note: "忽略" },
      { id: "n1", name: "根目录", type: "0", parent_id: "0", path: "/n1", sort: 1, depth: 0, created_at: 100, updated_at: 200, deleted_at: null, rev: 1, legacy_flag: 1 },
    ],
    tasks: [
      { id: "t3", title: "墓碑任务", status: "2", priority: 3, table_id: "n1", timeline_key: "tl1", publish_date: "2026-01-03", created_at: 120, updated_at: 220, deleted_at: 230, rev: 2, extra_note: "删除行" },
      { id: "t1", title: "已接取任务", description: "有链接", status: "4", priority: 8, difficulty: 2.5, review: "", table_id: "n1", timeline_key: "stale-key", restart_key: "r1", publish_date: "2026-01-01", target_date: "2026-02-01", done_date: null, shutdown_date: null, dedupe_key: "d1", claimed_at: 150, claim_token: "tok-1", created_at: 110, updated_at: 210, deleted_at: null, rev: 3 },
      { id: "t2", title: "缺列任务", status: "0", table_id: "n2", created_at: 130, updated_at: 240, rev: 1 },
      { id: "t4", title: "缺省时间任务", status: "1" },
    ],
    taskTimelines: [
      { id: "tl2", title: "已删除时间线", description: "", created_at: 140, updated_at: 245, deleted_at: 250, rev: 1 },
      { id: "tl1", title: "主线", description: "实体", created_at: 105, updated_at: 205, deleted_at: null, rev: 1 },
    ],
    taskTimelineLinks: [
      { id: "t1", task_id: "t1", timeline_id: "tl1", created_at: 106, updated_at: 206, deleted_at: null, rev: 1 },
      { id: "t3", task_id: "t3", timeline_id: "tl2", created_at: 121, updated_at: 221, deleted_at: 230, rev: 2 },
    ],
    taskWorkspaces: [
      { id: "w2", title: "工作区二", name: "w2", description: "", dir: null, created_at: 160, updated_at: 260, deleted_at: null, rev: 1 },
      { id: "w1", title: "工作区一", name: "w1", description: "缺列", dir: "/tmp/w1", created_at: 150, updated_at: 250, deleted_at: null, rev: 1 },
    ],
    taskWorkspaceLinks: [
      { id: "w1:t1", workspace_id: "w1", task_id: "t1", created_at: 151, updated_at: 251, deleted_at: null, rev: 1 },
    ],
  };
  const api = tasksApi();
  const empty = { exported: exportTasksData(api) };
  const first = run(importTasksData, exportTasksData, api, payload, "newest");
  const second = run(importTasksData, exportTasksData, api, payload, "newest");
  const overwrite = run(importTasksData, exportTasksData, api, payload, "overwrite");
  const invalidVersion = run(importTasksData, exportTasksData, api, { schemaVersion: 0 }, "newest");
  return { empty, first, second, overwrite, invalidVersion };
}

// ---------------------------------------------------------------- sites
function sitesScenario() {
  const payload = {
    schemaVersion: 2,
    sites: [
      { id: "s2", site_name: "缺列站点", created_at: 12, updated_at: 22, rev: 1, extra: true },
      { id: "s1", site_name: "主站", description: "有链接", bindable: 0, site_link: "[]", created_at: 10, updated_at: 20, deleted_at: null, rev: 2 },
    ],
    nodes: [
      { id: "n2", name: "子节点", parent_id: "n1", path: "/n1/n2", sort: 1, depth: 1, created_at: 11, updated_at: 21, rev: 1 },
      { id: "n1", name: "根节点", description: "", parent_id: "0", path: "/n1", sort: 0, depth: 0, created_at: 10, updated_at: 20, deleted_at: null, rev: 1, extra: "x" },
    ],
    nodeMappings: [
      { id: "nm2", site_id: "s1", node_id: "n2", created_at: 13, updated_at: 23, rev: 1 },
      { id: "nm1", site_id: "s1", node_id: "n1", created_at: 12, updated_at: 22, deleted_at: null, rev: 1 },
    ],
    tagMappings: [
      { id: "tm3", tag_id: "tag-work", item_id: "s1", item_type: "task", created_at: 14, updated_at: 24, rev: 1 },
      { id: "tm1", tag_id: "tag-work", item_id: "s1", item_type: "site", created_at: 14, updated_at: 24, deleted_at: null, rev: 1 },
      { id: "tm2", item_type: "site", item_id: "s1", created_at: 15, updated_at: 25, rev: 1 },
    ],
  };
  const api = sitesApi();
  const empty = { exported: exportSitesData(api) };
  const first = run(importSitesData, exportSitesData, api, payload, "newest");
  const second = run(importSitesData, exportSitesData, api, payload, "newest");
  const invalidVersion = run(importSitesData, exportSitesData, api, { schemaVersion: 9 }, "newest");
  return { empty, first, second, invalidVersion };
}

// ---------------------------------------------------------------- tags
function tagsScenario() {
  const payload = {
    schemaVersion: 2,
    tags: [
      { id: "tag-c", name: "生活", created_at: 30, updated_at: 40, deleted_at: 50, rev: 1 },
      { id: "tag-a", name: "工作", created_at: 10, updated_at: 20, deleted_at: null, rev: 1 },
      { id: "tag-b", name: "工作", created_at: 11, updated_at: 21, deleted_at: null, rev: 1, extra: true },
    ],
    mappings: [
      { id: "map-4", tag_id: null, item_id: "t9", item_type: "task", created_at: 20, updated_at: 30, rev: 1 },
      { id: "map-1", tag_id: "tag-a", item_id: "t1", item_type: "task", created_at: 12, updated_at: 22, rev: 1 },
      { id: "map-3", tag_id: "tag-c", item_id: "s1", item_type: "site", created_at: 13, updated_at: 23, rev: 1 },
      { id: "map-2", tag_id: "tag-a", item_id: "t1", item_type: "task", created_at: 14, updated_at: 24, rev: 1 },
      { id: "map-5", tag_id: "tag-a", item_id: "t2", item_type: "task", created_at: 15, updated_at: 25, deleted_at: 35, rev: 1 },
    ],
  };
  const api = tagsApi();
  const empty = { exported: exportTagsData(api) };
  const first = run(importTagsData, exportTagsData, api, payload, "newest");
  const second = run(importTagsData, exportTagsData, api, payload, "newest");
  const invalidVersion = run(importTagsData, exportTagsData, api, { schemaVersion: 9 }, "newest");
  return { empty, first, second, invalidVersion };
}

// ---------------------------------------------------------------- storage
function storageScenario() {
  const payload = {
    schemaVersion: 2,
    storage: [
      { id: "st2", name: "缺列物品", img_list: "[]", created_at: 12, updated_at: 22, deleted_at: 32, rev: 1 },
      { id: "st1", name: "电钻", brand: "品牌", unit: "台", stock: "2", location: "A1", img_list: '["https://example.com/a.png"]', remark: "备注", created_at: 10, updated_at: 20, deleted_at: null, rev: 2, extra: "忽略" },
    ],
    tagReferences: [{ id: "tag-x", name: "工具" }],
    tagMappings: [
      { id: "map-b", tag_id: "tag-x", item_id: "st1", item_type: "site", created_at: 12, updated_at: 22, rev: 1 },
      { id: "map-a", tag_id: "tag-x", item_id: "st1", item_type: "storage", created_at: 10, updated_at: 23, deleted_at: null, rev: 1 },
      { id: "map-d", tag_id: "tag-x", item_id: "st2", item_type: "storage", created_at: 11, updated_at: 21, deleted_at: 40, rev: 1 },
    ],
  };
  const api = storageApi();
  const empty = { exported: exportStorageData(api) };
  // 本地已有同一物品+标签的活映射：导入端应以「已关联」跳过，而不是撞唯一索引。
  api.db.prepare("INSERT INTO tag_mapping(id,tag_id,item_id,item_type,created_at,updated_at,deleted_at,rev) VALUES(?,?,?,?,?,?,NULL,1)")
    .run("map-old", "tid-tool", "st1", "storage", 9, 20);
  const first = run(importStorageData, exportStorageData, api, payload, "newest");
  const second = run(importStorageData, exportStorageData, api, payload, "newest");
  const invalidVersion = run(importStorageData, exportStorageData, api, "{}", "newest");
  const brokenRef = (() => {
    const fresh = storageApi();
    return run(importStorageData, exportStorageData, fresh, {
      schemaVersion: 2,
      storage: [{ id: "st1", name: "电钻", img_list: "[]", created_at: 10, updated_at: 20, deleted_at: null, rev: 1 }],
      tagReferences: [{ id: "tag-x", name: "工具" }],
      tagMappings: [{ id: "map-e", tag_id: "tag-x", item_id: "missing", item_type: "storage", created_at: 10, updated_at: 20, deleted_at: null, rev: 1 }],
    }, "newest");
  })();
  // 旧实现的严格时间戳：字段缺省（undefined）与显式 null 不等价，整批回滚。
  const undefinedDeletedAt = (() => {
    const fresh = storageApi();
    return run(importStorageData, exportStorageData, fresh, {
      schemaVersion: 2,
      storage: [{ id: "st1", name: "电钻", img_list: "[]", created_at: 10, updated_at: 20, deleted_at: null, rev: 1 }],
      tagReferences: [{ id: "tag-x", name: "工具" }],
      tagMappings: [{ id: "map-f", tag_id: "tag-x", item_id: "st1", item_type: "storage", created_at: 10, updated_at: 20, rev: 1 }],
    }, "newest");
  })();
  return { empty, first, second, invalidVersion, brokenRef, undefinedDeletedAt };
}

let snapshot;
try {
  snapshot = {
    说明: "迁移前实现生成的备份特性化基线；键为场景，值含导出数据、导入回执与二次导入结果。",
    tasks: tasksScenario(),
    sites: sitesScenario(),
    tags: tagsScenario(),
    storage: storageScenario(),
  };
} finally {
  Date.now = realNow;
}

if (process.argv.includes("--dump")) {
  const out = process.argv[process.argv.indexOf("--dump") + 1];
  writeFileSync(out, stable(snapshot) + "\n");
  console.log("已写出当前快照：" + out);
} else if (process.argv.includes("--write")) {
  mkdirSync(dirname(goldenPath), { recursive: true });
  writeFileSync(goldenPath, stable(snapshot) + "\n");
  console.log("已写入特性化基线：" + goldenPath);
} else {
  const golden = JSON.parse(readFileSync(goldenPath, "utf8"));
  assert.equal(stable(snapshot), stable(golden), "备份输出与迁移前基线不一致");
  console.log("备份特性化基线通过：tasks / sites / tags / storage 输出与迁移前一致");
}
