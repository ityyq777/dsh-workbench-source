import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { setup, apply, storageSync } from "../../../packages/addons/storage/lib/index.js";
import { exportStorageData, importStorageData } from "../../../packages/addons/storage/lib/infra/backup.js";
import { configDecl } from "../../../packages/addons/storage/lib/infra/config.js";
import { ensureSchema as ensureTagsSchema } from "../../../packages/addons/tags/lib/db/db.js";
import { exportTagsData, importTagsData } from "../../../packages/addons/tags/lib/infra/backup.js";
import { createConfigCenter, normalizeConfigDecl } from "../../../packages/shell/lib/config/config-center.js";
import { createHostConfigActions } from "../../../packages/shell/lib/config/host-config-actions.js";
const db = new DatabaseSync(":memory:"),
  defs = {},
  events = [];
let enabled = false;
// 配置已交给宿主统一配置中心：测试里接真实配置中心（内存库），
// 这样能同时验证声明合法、读值走 api.config.values()、兼容 action 转调 wb.configCenter*。
const HOST_DOMAIN = "wb-addon-storage";
db.exec("CREATE TABLE IF NOT EXISTS meta (domain TEXT NOT NULL, key TEXT NOT NULL, v TEXT NOT NULL, PRIMARY KEY(domain, key))");
const hostCenter = createConfigCenter({ db, log: () => {} });
hostCenter.register(HOST_DOMAIN, configDecl());
const hostConfigActions = createHostConfigActions(hostCenter);
const hostActionCalls = [];
const api = {
  db,
  action: (name, def) => (defs[name] = def),
  emit: (...args) => events.push(args),
  log: () => {},
  caps: { has: (id) => id === "wb-addon-tags" && enabled },
  addon: { id: HOST_DOMAIN, version: "" },
  config: hostCenter.api(HOST_DOMAIN),
  call: async (name, args) => {
    hostActionCalls.push(name);
    const def = hostConfigActions.get(name);
    if (!def) throw new Error("测试替身未实现宿主 action：" + name);
    return { result: await def.execute(args || {}) };
  },
};
setup(api);
const call = (name, args = {}) => defs[name].execute(args, { origin: "ui" });
const count = (table) => Number(db.prepare("SELECT COUNT(*) n FROM " + table).get().n);
assert.equal(Object.keys(defs).length, 10, "删掉 8 个兼容 action 与 actionSchema 快照后剩 10 个业务 action");
assert.equal(call("storage.capabilities").tags, false);
assert.throws(() => call("storage.create", { name: " " }), /名称/);
assert.throws(() => call("storage.create", { name: "x", stock: 1 }), /字符串/);
assert.throws(() => call("storage.create", { name: "x", imgList: ["javascript:alert(1)"] }), /HTTP/);
assert.throws(() => call("storage.create", { name: "x", tagIds: ["t1"] }), /标签插件/);
const first = call("storage.create", {
  name: "电池",
  brand: "测试品牌",
  unit: "盒",
  stock: "1~2",
  imgList: ["https://example.com/battery.png"],
  remark: "旧备注",
}).storage;
assert.equal(first.stock, "1~2");
assert.equal(first.location, "", "location defaults to an empty string");
assert.equal(call("storage.update", { id: first.id, location: "  储物柜 A 层  " }).storage.location, "储物柜 A 层");
assert.equal(call("storage.list", { text: "储物柜" }).total, 1, "text search hits location");
assert.equal(call("storage.list", { sortColumn: "location", sortOrder: "asc" }).total, 1);
assert.throws(() => call("storage.create", { name: "bad-location", location: 1 }), /字符串/);
assert.throws(() => call("storage.create", { name: "long-location", location: "长".repeat(201) }), /过长/);
assert.equal(call("storage.update", { id: first.id, remark: "新备注" }).storage.remark, "新备注");
assert.equal(call("storage.get", { id: first.id }).location, "储物柜 A 层", "update keeps location when omitted");
assert.equal(call("storage.get", { id: first.id }).imgList.length, 1);
assert.equal(call("storage.list", { text: "新备注" }).total, 1);
assert.equal(call("storage.list", { text: "测试品牌" }).total, 1);
assert.throws(() => call("storage.list", { tagIds: ["t1"] }), /标签插件/);
assert.equal(call("storageTags.search").total, 0);
assert.deepEqual(call("storageTags.byIds", { ids: ["t1"] }), { items: [] });
db.exec(
  "CREATE TABLE tag(id TEXT PRIMARY KEY,name TEXT,created_at INTEGER,updated_at INTEGER,deleted_at INTEGER,rev INTEGER); CREATE TABLE tag_mapping(id TEXT PRIMARY KEY,tag_id TEXT,item_id TEXT,item_type TEXT,created_at INTEGER,updated_at INTEGER,deleted_at INTEGER,rev INTEGER); CREATE UNIQUE INDEX mapping_unique ON tag_mapping(item_type,item_id,tag_id) WHERE deleted_at IS NULL; INSERT INTO tag VALUES('t1','电器',1,1,NULL,1),('t2','耗材',1,1,NULL,1)",
);
enabled = true;
assert.equal(call("storage.capabilities").tags, true);
call("storage.update", { id: first.id, tagIds: ["t1", "t2"] });
assert.equal(call("storage.get", { id: first.id }).tags.length, 2);
assert.equal(call("storage.list", { tagIds: ["t1"] }).total, 1);
assert.equal(call("storageTags.search", { text: "电", pageSize: 1 }).items[0].name, "电器");
assert.equal(call("storageTags.byIds", { ids: ["t1"] }).items.length, 1);
call("storage.update", { id: first.id, tags: ["t1"] });
assert.equal(count("tag_mapping"), 2);
call("storage.update", { id: first.id, tagIds: ["t1", "t2"] });
assert.equal(count("tag_mapping"), 2);
enabled = false;
call("storage.update", { id: first.id, remark: "禁用期间保存", tagIds: [] });
assert.equal(call("storage.get", { id: first.id }).tags.length, 0);
assert.equal(Number(db.prepare("SELECT COUNT(*) n FROM tag_mapping WHERE deleted_at IS NULL").get().n), 2);
enabled = true;
assert.equal(call("storage.get", { id: first.id }).tags.length, 2);
for (let i = 0; i < 20; i++) call("storage.create", { name: "物品" + String(i).padStart(2, "0") });
const page = call("storage.list", { pageNumber: 2, pageSize: 8, sortColumn: "name", sortOrder: "asc" });
assert.equal(page.items.length, 8);
assert.equal(page.total, 21);
assert.equal(Math.ceil(page.total / page.pageSize), 3);
assert.equal(call("storage.list", { pageNumber: 999, pageSize: 8 }).pageNumber, 3);
assert.throws(() => call("storage.list", { sortColumn: "name;DROP TABLE storage" }), /排序/);
const before = count("storage"),
  beforeMappings = count("tag_mapping"),
  ev = events.length;
assert.equal(db.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE name='sync_change_log'").get().n, 0, "变更日志表已下线");
// 失败注入改到同一事务里确实会写的 tag_mapping：storage 行先写，标签替换阶段再失败，验证整体回滚。
db.exec("CREATE TRIGGER reject_mapping_insert BEFORE INSERT ON tag_mapping BEGIN SELECT RAISE(ABORT,'injected failure'); END");
db.exec("CREATE TRIGGER reject_mapping_update BEFORE UPDATE ON tag_mapping BEGIN SELECT RAISE(ABORT,'injected failure'); END");
assert.throws(() => call("storage.create", { name: "回滚", tagIds: ["t1"] }), /injected/);
assert.throws(() => call("storage.update", { id: first.id, name: "回滚更新", tagIds: [] }), /injected/);
assert.throws(() => call("storage.delete", { id: first.id }), /injected/);
assert.equal(count("storage"), before);
assert.equal(count("tag_mapping"), beforeMappings);
assert.equal(events.length, ev);
assert.equal(call("storage.get", { id: first.id }).name, "电池");
assert.equal(call("storage.get", { id: first.id }).tags.length, 2);
db.exec("DROP TRIGGER reject_mapping_insert; DROP TRIGGER reject_mapping_update");
// ── 配置：声明交给宿主，读取走 api.config.values()，旧 action 变兼容层 ──
// 声明形状自检（宿主 register 时已校验过一遍，这里守住事实源不被改坏）。
const declared = configDecl();
const decl = normalizeConfigDecl("wb-addon-storage", declared);
assert.equal(decl.groups.length, 11, "界面 / 列表 / 数据三个功能面 + 八个叶子组");
assert.deepEqual(decl.groups.map((g) => g.key),
  ["ui", "ui.background", "ui.body", "ui.delete", "ui.stock", "list", "list.paging", "list.sort", "data", "data.paging", "data.columns"]);
assert.deepEqual(decl.groups.filter((g) => g.parent).map((g) => [g.key, g.parent]),
  [["ui.background", "ui"], ["ui.body", "ui"], ["ui.delete", "ui"], ["ui.stock", "ui"],
    ["list.paging", "list"], ["list.sort", "list"], ["data.paging", "data"], ["data.columns", "data"]],
  "子组的上级必须是所在功能面");
// 每个叶子组只回答一个问题（1–2 条），三个顶层组只做导航（0 条）。
assert.deepEqual(decl.groups.map((g) => [g.key, decl.items.filter((i) => i.group === g.key).length]),
  [["ui", 0], ["ui.background", 1], ["ui.body", 1], ["ui.delete", 1], ["ui.stock", 1],
    ["list", 0], ["list.paging", 1], ["list.sort", 2],
    ["data", 0], ["data.paging", 1], ["data.columns", 2]],
  "叶子组 1–2 项、容器组 0 项");
assert.deepEqual(decl.items.map((i) => [i.key, i.group]),
  [["ui.pageTransparent", "ui.background"], ["ui.bodyMode", "ui.body"], ["ui.confirmDelete", "ui.delete"], ["ui.lowStockThreshold", "ui.stock"],
    ["list.pageSize", "list.paging"], ["list.sortColumn", "list.sort"], ["list.sortOrder", "list.sort"],
    ["data.pageSize", "data.paging"], ["data.includeDeleted", "data.columns"], ["data.showSystemColumns", "data.columns"]],
  "条目归组：每项落在回答它的那个叶子组");
assert.equal(decl.items.length, 10);
for (const item of decl.items) {
  assert.ok(decl.groups.some((g) => g.key === item.group), item.key + " 必须落在已声明分组");
  assert.ok(["switch", "slider", "input", "textarea", "select", "multiselect"].includes(item.uiType));
  assert.ok(["boolean", "number", "string", "string[]"].includes(item.valueType));
  if (item.uiType === "select") {
    assert.ok(item.options.length > 0, item.key + " 枚举必须有 options");
    assert.ok(item.options.some((o) => o.value === item.default), item.key + " 默认值必须在 options 内");
  }
  if (item.uiType === "switch") assert.equal(typeof item.default, "boolean");
}
// 插件不再自建旧配置表；宿主配置表由配置中心创建。
assert.equal(db.prepare("SELECT name FROM sqlite_master WHERE name='storage_config_scheme'").get(), undefined, "插件不再自建 storage_config_scheme");
assert.ok(db.prepare("SELECT name FROM sqlite_master WHERE name='host_config_scheme'").get(), "方案存在宿主表");
// 读值走宿主：直接调 wb.configCenter*，插件侧不再保留 storage.config* 兼容 action。
const hostCall = async (name, args = {}) => (await api.call(name, Object.assign({ domain: HOST_DOMAIN }, args))).result;
let state = await hostCall("wb.configCenterGet");
assert.equal(state.domain, HOST_DOMAIN);
assert.equal(state.declared.items.length, 10);
assert.equal(state.values["ui.bodyMode"], "markdown");
assert.equal(state.overrides["ui.bodyMode"], undefined);
await hostCall("wb.configCenterSet", {
  values: {
    "list.pageSize": 24,
    "list.sortColumn": "name",
    "list.sortOrder": "asc",
    "data.pageSize": 25,
    "data.includeDeleted": true,
    "data.showSystemColumns": true,
    "ui.confirmDelete": false,
    "ui.bodyMode": "text",
  },
});
assert.equal(call("storage.list").pageSize, 24);
state = await hostCall("wb.configCenterGet");
assert.equal(state.values["ui.bodyMode"], "text");
await assert.rejects(() => hostCall("wb.configCenterSet", { values: { "ui.bodyMode": "html" } }), /非法/);
await assert.rejects(() => hostCall("wb.configCenterSet", { values: { "list.pageSize": 16, unknown: true } }), /未知/);
state = await hostCall("wb.configCenterGet");
assert.equal(state.values["list.pageSize"], 24);
await hostCall("wb.configCenterReset");
state = await hostCall("wb.configCenterGet");
assert.equal(state.values["ui.bodyMode"], "markdown");
// 兼容 action 已彻底下线（旧客户端改调宿主 wb.configCenter*）。
for (const name of Object.keys(defs).filter((k) => k.startsWith("storage.config"))) {
  throw new Error("旧配置兼容 action 应已删除：" + name);
}
// 数据页 action 已下线：数据浏览走宿主统一「数据」页，逐列筛选由 storage.list 承担。
assert.equal(defs["storage.dataTables"], undefined, "storage.dataTables 已下线");
assert.equal(defs["storage.dataQuery"], undefined, "storage.dataQuery 已下线");
assert.equal(call("storage.stats").withImages, 1);
assert.equal(call("storage.stats").tagged, 1);
// Export must not capture other domains; import must not overwrite their ids.
db.prepare("INSERT INTO tag_mapping VALUES('foreign','t1','site-1','site',1,1,NULL,1)").run();
const backup = exportStorageData(api);
assert.equal(backup.storage.find((r) => r.id === first.id).location, "储物柜 A 层", "export keeps location");
assert.equal(backup.tagMappings.length, 2);
// 配置方案归宿主配置中心，物品备份不再携带旧配置表快照。
assert.equal(Object.prototype.hasOwnProperty.call(backup, "configSchemes"), false, "备份不应再导出 configSchemes");
const foreign = { ...backup.tagMappings[0], id: "foreign", updated_at: Date.now() + 1000 };
let result = importStorageData(api, JSON.stringify({ ...backup, tagMappings: [foreign] }), { policy: "overwrite" });
assert.equal(result.ok, false);
assert.match(result.message, /冲突/);
assert.equal(db.prepare("SELECT item_type FROM tag_mapping WHERE id='foreign'").get().item_type, "site");
const bad = { ...backup, storage: [{ ...backup.storage[0], id: "bad", name: "" }] };
assert.equal(importStorageData(api, JSON.stringify(bad)).ok, false);
assert.equal(importStorageData(api, "{broken").ok, false);
for (const field of ["created_at", "updated_at", "deleted_at"]) {
  const invalidTime = { ...backup, storage: [{ ...backup.storage[0], [field]: Number.MAX_SAFE_INTEGER }] };
  assert.equal(importStorageData(api, JSON.stringify(invalidTime), { policy: "overwrite" }).ok, false);
}
assert.equal(call("storage.get", { id: first.id }).name, "电池");
assert.equal(
  importStorageData(
    api,
    JSON.stringify({ ...backup, tagMappings: [{ ...backup.tagMappings[0], tag_id: "missing" }] }),
    { policy: "overwrite" },
  ).ok,
  false,
);
// Restore into a clean database, with tags restored first.
const db2 = new DatabaseSync(":memory:");
const api2 = { ...api, db: db2, action: () => {}, emit: () => {} };
setup(api2);
assert.equal(importStorageData(api2, JSON.stringify(backup)).ok, false);
assert.equal(Number(db2.prepare("SELECT COUNT(*) n FROM storage").get().n), 0);
db2.exec(
  "CREATE TABLE tag(id TEXT PRIMARY KEY,name TEXT,deleted_at INTEGER); INSERT INTO tag VALUES('t1','电器',NULL),('t2','耗材',NULL); CREATE TABLE tag_mapping(id TEXT PRIMARY KEY,tag_id TEXT,item_id TEXT,item_type TEXT,created_at INTEGER,updated_at INTEGER,deleted_at INTEGER,rev INTEGER)",
);
result = importStorageData(api2, JSON.stringify(backup));
assert.equal(result.ok, true);
// 23 = 21 条物品 + 2 条标签映射；旧配置方案行不再随备份走，所以比 1.6.x 少 1 行。
assert.equal(result.imported, 23);
assert.equal(importStorageData(api2, JSON.stringify(backup), { policy: "skip" }).skipped, 23);
assert.equal(importStorageData(api2, JSON.stringify(backup)).skipped, 23);
const incoming = {
  ...backup,
  storage: backup.storage.map((r) => ({ ...r, remark: "新备份", updated_at: r.updated_at + 10000 })),
};
db2.exec("CREATE TRIGGER reject_storage_update BEFORE UPDATE ON storage BEGIN SELECT RAISE(ABORT,'backup rollback'); END");
result = importStorageData(api2, JSON.stringify(incoming));
assert.equal(result.ok, false);
assert.equal(result.imported, 0);
assert.notEqual(db2.prepare("SELECT remark FROM storage LIMIT 1").get().remark, "新备份");
db2.close();
// Real tags import merges t1 into existing t0; storage resolves its snapshot.
const db3 = new DatabaseSync(":memory:");
ensureTagsSchema(db3, () => {});
const api3 = { ...api, db: db3, action: () => {}, emit: () => {} };
setup(api3);
// tag 表已有 8 列（含 deleted_at/rev），不带列名的短 INSERT 会列数失配，这里显式列出。
db3.exec("INSERT INTO tag(id,name,created_at,updated_at,deleted_at,rev) VALUES('t0','电器',0,0,NULL,1)");
const tagBackup = exportTagsData(api);
assert.equal(tagBackup.mappings.length, 0);
const tagResult = importTagsData(api3, JSON.stringify(tagBackup), { policy: "overwrite" });
assert.equal(tagResult.ok, true);
assert.equal(tagResult.merged, 1);
assert.equal(db3.prepare("SELECT id FROM tag WHERE name='电器'").get().id, "t0");
assert.equal(db3.prepare("SELECT id FROM tag WHERE id='t1'").get(), undefined);
const legacy = { ...backup };
delete legacy.tagReferences;
result = importStorageData(api3, JSON.stringify(legacy));
assert.equal(result.ok, false);
assert.match(result.message, /旧版.*快照/);
assert.equal(db3.prepare("SELECT COUNT(*) n FROM storage").get().n, 0);
result = importStorageData(api3, JSON.stringify(backup));
assert.equal(result.ok, true);
assert.equal(db3.prepare("SELECT tag_id FROM tag_mapping WHERE item_id=? AND tag_id='t0'").get(first.id).tag_id, "t0");
assert.equal(db3.prepare("SELECT COUNT(*) n FROM tag_mapping WHERE tag_id='t1'").get().n, 0);
assert.equal(importStorageData(api3, JSON.stringify(backup)).ok, true);
// A deleted original id must not hide an active relationship after name merging.
// 原表 6 列序是 (id,name,created_at,updated_at,deleted_at,rev)，t1 是软删行（deleted_at=2），
// 不占 uk_tag_name 唯一索引位；显式列名避免新加列后短 INSERT 列数失配。
db3.exec("INSERT INTO tag(id,name,created_at,updated_at,deleted_at,rev) VALUES('t1','电器',1,2,2,1)");
assert.equal(importTagsData(api3, JSON.stringify(tagBackup), { policy: "overwrite" }).merged, 1);
assert.equal(db3.prepare("SELECT deleted_at FROM tag WHERE id='t1'").get().deleted_at, 2);
assert.equal(importStorageData(api3, JSON.stringify(backup), { policy: "overwrite" }).ok, true);
assert.equal(db3.prepare("SELECT COUNT(*) n FROM tag_mapping WHERE tag_id='t1'").get().n, 0);
assert.equal(
  db3
    .prepare(
      "SELECT COUNT(*) n FROM tag_mapping m JOIN tag t ON t.id=m.tag_id WHERE m.deleted_at IS NULL AND t.deleted_at IS NULL",
    )
    .get().n,
  2,
);
// Old tags bundles cannot import storage-owned or site-owned mappings.
const oldTags = {
  ...tagBackup,
  mappings: [...backup.tagMappings, { ...backup.tagMappings[0], id: "legacy-site", item_type: "site" }],
};
const mappingCount = db3.prepare("SELECT COUNT(*) n FROM tag_mapping").get().n;
assert.equal(importTagsData(api3, JSON.stringify(oldTags), { policy: "overwrite" }).ok, true);
assert.equal(db3.prepare("SELECT COUNT(*) n FROM tag_mapping").get().n, mappingCount);
// Duplicate canonical relationships reuse the existing target association.
const alternate = { ...backup, tagMappings: backup.tagMappings.map((r) => ({ ...r, id: "alternate-" + r.id })) };
assert.equal(importStorageData(api3, JSON.stringify(alternate), { policy: "overwrite" }).ok, true);
assert.equal(db3.prepare("SELECT COUNT(*) n FROM tag_mapping").get().n, mappingCount);
for (const tagReferences of [
  {},
  [
    { id: "t1", name: "电器" },
    { id: "t1", name: "电器" },
  ],
  [],
]) {
  assert.equal(
    importStorageData(api3, JSON.stringify({ ...backup, tagReferences }), { policy: "overwrite" }).ok,
    false,
  );
}
// Remapping and storage rows also roll back together on a failed mapping log.
const beforeRollback = db3.prepare("SELECT remark FROM storage WHERE id=?").get(first.id).remark;
db3.exec(
  "CREATE TRIGGER reject_mapping_log BEFORE INSERT ON tag_mapping BEGIN SELECT RAISE(ABORT,'mapped backup rollback'); END",
);
result = importStorageData(api3, JSON.stringify(incoming), { policy: "overwrite" });
assert.equal(result.ok, false);
assert.match(result.message, /mapped backup rollback/);
assert.equal(db3.prepare("SELECT remark FROM storage WHERE id=?").get(first.id).remark, beforeRollback);
db3.close();
// Legacy snapshots still restore safely when original ids exist.
assert.equal(importStorageData(api, JSON.stringify(legacy), { policy: "overwrite" }).ok, true);
assert.equal(call("storage.delete", { id: first.id }).removedTagMappings, 2);
assert.equal(call("storage.get", { id: first.id }), null);
assert.equal(call("storage.delete", { id: first.id }).deleted, false);
assert.equal(call("storage.list").total, 20);
assert.equal(call("storage.stats").tagged, 0);
// 含已删行的统计改由宿主统一「数据」页负责，这里只守住本域列表口径。
assert.equal(call("storage.list").total, 20);
assert.equal(storageSync.tables.length, 1);
assert.equal(storageSync.tables[0].name, "storage");
let domain;
apply({
  workbench: {
    registerDomain: (def) => {
      domain = def;
      return () => {};
    },
  },
  effect: (fn) => fn(),
});
assert.equal(domain.id, "wb-addon-storage");
const pkg = JSON.parse(readFileSync(new URL("../../../packages/addons/storage/package.json", import.meta.url), "utf8"));
assert.equal(domain.version, pkg.version);
assert.equal(domain.views.find((v) => v.id === "stats").title.zh, "统计");
// 配置视图已交给宿主统一配置页：插件不再注册 config 视图，只留声明。
assert.equal(domain.views.some((v) => v.id === "config"), false, "插件不应再注册配置视图");
assert.deepEqual(domain.config, declared, "registerDomain 必须带 config 声明原样");
// 0.30 起表声明带持久性：domain.tables 是 [{name,persistence}]，不再是裸表名数组。
assert.deepEqual(domain.tables.map((t) => t.name), ["storage"]);
assert.equal(domain.tables[0].persistence, "persistent", "储物数据必须声明为持久表，才进同步与备份");
assert.deepEqual(domain.capability.requires, []);
for (const def of Object.values(defs)) for (const key of def.input.required || []) assert.ok(def.input.properties[key]);
// 1.5.0 -> 1.5.1：老库缺 location 列时必须幂等补列且原数据不丢。
const db4 = new DatabaseSync(":memory:");
db4.exec(
  "CREATE TABLE storage (id TEXT PRIMARY KEY,name TEXT NOT NULL,brand TEXT NOT NULL DEFAULT '',unit TEXT NOT NULL DEFAULT '',stock TEXT NOT NULL DEFAULT '',img_list TEXT NOT NULL DEFAULT '[]',remark TEXT NOT NULL DEFAULT '',created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL,deleted_at INTEGER,rev INTEGER NOT NULL DEFAULT 1)",
);
db4.exec("INSERT INTO storage VALUES('legacy','旧物品','旧品牌','盒','1','[]','旧备注',11,11,NULL,1)");
const columns = () => db4.prepare("PRAGMA table_info(storage)").all().map((c) => c.name);
assert.equal(columns().includes("location"), false, "legacy table starts without location");
const api4 = { ...api, db: db4, action: () => {}, emit: () => {} };
setup(api4);
assert.equal(columns().includes("location"), true, "setup adds location to a legacy table");
setup(api4);
assert.equal(columns().filter((n) => n === "location").length, 1, "migration is idempotent");
assert.equal(db4.prepare("SELECT COUNT(*) n FROM storage").get().n, 1, "legacy rows survive the migration");
assert.equal(db4.prepare("SELECT location FROM storage WHERE id='legacy'").get().location, "", "legacy rows default to empty location");
assert.equal(db4.prepare("SELECT name FROM storage WHERE id='legacy'").get().name, "旧物品");
db4.close();
db.close();
console.log(
  "PASS storage: CRUD, validation, pagination, tags missing/disabled/recovery, config/data, backups, sync ownership, transactional rollback",
);
