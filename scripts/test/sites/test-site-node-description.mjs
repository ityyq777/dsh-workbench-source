import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { ensureSchema, insertNode, rowNode } from "../../../packages/addons/sites/lib/db/db.js";
import { registerSiteTreeActions } from "../../../packages/addons/sites/lib/tree/tree.js";
import { exportSitesData, importSitesData } from "../../../packages/addons/sites/lib/infra/backup.js";
import { reconcileSiteTree, siteSync } from "../../../packages/addons/sites/lib/infra/sync.js";
import { SyncEngine, SyncClock } from "../../../packages/shell/lib/sync/sync.js";

// Entire suite uses isolated in-memory databases; no profile or network access.
const databases = [];
function database() {
  const db = new DatabaseSync(":memory:");
  databases.push(db);
  db.exec("CREATE TABLE sync_state(k TEXT PRIMARY KEY, v TEXT NOT NULL)");
  return db;
}
function apiFor(db) {
  const defs = {};
  const api = { db, emit() {}, action(name, def) { defs[name] = def; } };
  registerSiteTreeActions(api);
  return { api, defs, call(name, args = {}) { return defs[name].execute(args, { origin: "ui" }); } };
}
const long = "  目录描述全文：中文 😀\n<标签> & Markdown **原文**\n".repeat(500) + " 尾部保留  ";
try {
  const old = database();
  old.exec("CREATE TABLE site_node(id TEXT PRIMARY KEY,name TEXT NOT NULL,parent_id TEXT NOT NULL DEFAULT '0',path TEXT NOT NULL,sort INTEGER NOT NULL DEFAULT 0,depth INTEGER NOT NULL DEFAULT 0,created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL,deleted_at INTEGER,rev INTEGER NOT NULL DEFAULT 1,legacy_extra TEXT)");
  old.exec("INSERT INTO site_node VALUES('old','旧目录','0','/old/',3,0,11,22,NULL,7,'保留额外列'),('deleted','已删','old','/old/deleted/',2,1,12,23,24,9,'墓碑也保留')");
  const before = old.prepare("SELECT * FROM site_node ORDER BY id").all();
  ensureSchema(old);
  ensureSchema(old);
  assert.deepEqual(old.prepare("SELECT * FROM site_node ORDER BY id").all().map(row => ({ ...row })), before.map(row => ({ ...row, description: "" })));
  const column = old.prepare("PRAGMA table_info(site_node)").all().filter(row => row.name === "description");
  assert.equal(column.length, 1);
  assert.equal(column[0].type, "TEXT");
  assert.equal(column[0].notnull, 1);
  assert.equal(column[0].dflt_value, "''");
  old.prepare("UPDATE site_node SET description=? WHERE id='old'").run(long);
  ensureSchema(old);
  assert.equal(old.prepare("SELECT description FROM site_node WHERE id='old'").get().description, long);
  assert.equal(rowNode(before[0]).description, "");

  const db = database();
  ensureSchema(db);
  const { api, defs, call } = apiFor(db);
  for (const name of ["siteNodes.create", "siteNodes.rename"]) {
    assert.equal(defs[name].input.properties.description.type, "string");
    assert.ok(!defs[name].input.required?.includes("description"));
  }
  const created = call("siteNodes.create", { name: "目录", description: long });
  const id = created.node.id;
  assert.equal(created.node.description, long);
  assert.ok(defs["siteNodes.create"].render(created).includes(long));
  assert.equal(call("siteNodes.create", { name: "默认" }).node.description, "");
  assert.equal(db.prepare("SELECT description FROM site_node WHERE id=?").get(id).description, long);
  const child = call("siteNodes.create", { name: "子目录", parentId: id, description: "子描述" }).node;
  assert.equal(call("siteNodes.tree")[0].description, long);
  assert.equal(call("siteNodes.tree")[0].children[0].description, "子描述");
  assert.equal(call("siteNodes.children", { id: "0" })[0].description, long);
  assert.equal(call("siteNodes.multipleChildren", { ids: [id] })[0].children[0].description, "子描述");
  assert.equal(call("siteNodes.pathChildren", { id: child.id })[0].children[0].description, long);
  assert.ok(defs["siteNodes.tree"].render(call("siteNodes.tree")).includes(long));
  let result = call("siteNodes.rename", { id, name: "新名" });
  assert.equal(result.node.description, long, "omission preserves description");
  assert.ok(defs["siteNodes.rename"].render(result).includes(long));
  result = call("siteNodes.rename", { id, name: "新名", description: "" });
  assert.equal(result.node.description, "");
  assert.equal(db.prepare("SELECT description FROM site_node WHERE id=?").get(id).description, "");
  assert.equal(call("siteNodes.rename", { id, name: "新名", description: "" }).unchanged, true);
  result = call("siteNodes.rename", { id, description: long });
  assert.equal(result.node.name, "未命名", "preserve legacy omitted-name behavior");
  assert.equal(result.node.description, long);
  assert.equal(db.prepare("SELECT description FROM site_node WHERE id=?").get(id).description, long, "节点行 description 已更新");

  const exported = exportSitesData(api);
  assert.equal(exported.nodes.find(row => row.id === id).description, long);
  const restored = database();
  ensureSchema(restored);
  const restoredApi = apiFor(restored).api;
  assert.equal(importSitesData(restoredApi, JSON.stringify(exported)).ok, true);
  assert.deepEqual(exportSitesData(restoredApi), exported, "backup roundtrip includes full text");
  assert.equal(importSitesData(restoredApi, JSON.stringify(exported), { policy: "skip" }).imported, 0);
  const legacy = structuredClone(exported);
  for (const row of legacy.nodes) delete row.description;
  const legacyDb = database();
  ensureSchema(legacyDb);
  assert.equal(importSitesData(apiFor(legacyDb).api, JSON.stringify(legacy)).ok, true);
  assert.ok(legacyDb.prepare("SELECT description FROM site_node").all().every(row => row.description === ""));
  assert.equal(importSitesData(restoredApi, JSON.stringify(legacy), { policy: "overwrite" }).ok, true);
  assert.equal(restored.prepare("SELECT description FROM site_node WHERE id=?").get(id).description, "");
  assert.equal(restored.prepare("SELECT description FROM site_node WHERE id=?").get(id).description, "", "节点行 description 已清空");
  assert.equal(importSitesData(restoredApi, JSON.stringify(exported), { policy: "overwrite" }).ok, true);
  assert.equal(restored.prepare("SELECT description FROM site_node WHERE id=?").get(id).description, long);

  const local = db.prepare("SELECT * FROM site_node WHERE id=?").get(id);
  const newer = { ...local, name: "远端新名", updated_at: local.updated_at + 100 };
  delete newer.description;
  let merged = reconcileSiteTree([newer], [local]).rows;
  assert.equal(merged[0].description, long, "old remote omitting description preserves local full text");
  assert.equal(merged[0].name, "远端新名");
  assert.equal(reconcileSiteTree([{ ...newer, description: "" }], [local]).rows[0].description, "");
  assert.equal(reconcileSiteTree([newer], []).rows[0].description, "");
  const tombstone = { ...newer, id: "tomb", deleted_at: newer.updated_at, description: long };
  assert.equal(reconcileSiteTree([tombstone], []).rows[0].description, long);
  const remote = { ...newer, description: long + "远端", parent_id: "missing", path: "/broken/" };
  const syncDb = database();
  ensureSchema(syncDb);
  insertNode(syncDb, local);
  let pushed;
  const engine = new SyncEngine({
    db: syncDb,
    // 同步清单按域 tables 的 persistence 过滤：只给 sync 不给 tables 会被当成「未声明 persistence」跳过。
    domains: [{ id: "sites", tables: [{ name: "site_node", persistence: "persistent" }], sync: { tables: siteSync.tables.filter((t) => t.name === "site_node") } }],
    userId: "test", deviceId: "test", epoch: "test",
    // 用真实 SyncClock（含 calibrate/getOffset/now），再把它钉在常量时间上便于断言。
    clock: Object.assign(new SyncClock(), { now: () => 1 }),
    transport: {
      // 0.31 起 run() 先开会话（open → 逐表策略 → close），单表入口 syncTreeTable 已删。
      async open() { return { session_id: "test-session", server_time: 1, expires_at: 9e15 }; },
      async close() { return { ok: true }; },
      async push() { return { ok: true, table: "site_node", accepted: [], rejected: [], server_time: 1 }; },
      // v3 树表：先取摘要与完整行，再整表覆盖；没有版本号、没有 snapshot。
      async summary() {
        return {
          ok: true, table: "site_node", next: null, has_more: false, count: 2, server_time: 1,
          rows: [
            { id: remote.id, deleted: false, updated_at: remote.updated_at },
            { id: "tomb", deleted: true, updated_at: tombstone.updated_at },
          ],
        };
      },
      async rows(request) {
        const all = [remote, tombstone];
        return { ok: true, table: "site_node", rows: all.filter((row) => request.ids.includes(row.id)), server_time: 1 };
      },
      async full(request) { pushed = request.rows; return { ok: true, table: "site_node", count: request.rows.length, server_time: 1 }; },
    },
  });
  // Exercise actual host reconcile -> replaceRows -> full-save transport with an offline fake.
  // 0.31 起宿主同步按域清单逐表跑策略，"syncTreeTable" 单表入口已删；
  // 这里只挂 site_node 一张表，用整表策略（strategy: whole）走同一套 reconcile → replaceRows。
  await engine.run();
  assert.equal(syncDb.prepare("SELECT description FROM site_node WHERE id=?").get(id).description, remote.description);
  assert.equal(syncDb.prepare("SELECT parent_id FROM site_node WHERE id=?").get(id).parent_id, "0");
  assert.equal(syncDb.prepare("SELECT description FROM site_node WHERE id='tomb'").get().description, long);
  assert.equal(pushed.find(row => row.id === id).description, remote.description);
  assert.deepEqual(reconcileSiteTree(pushed, pushed).rows, pushed, "sync convergence is idempotent");
  console.log("PASS site node description: migration, actions/render/schema, backup, actual host tree save (offline)");
} finally {
  for (const db of databases) db.close();
}
