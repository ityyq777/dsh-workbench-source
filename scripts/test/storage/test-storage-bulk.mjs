import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { setup } from "../../../packages/addons/storage/lib/index.js";
const db = new DatabaseSync(":memory:"), defs = {}, events = [];
let tags = false;
setup({ db, action: (n,d) => defs[n]=d, emit: (...a) => events.push(a), log() {}, caps: { has: () => tags } });
const call = (n,a={}, origin="ui") => defs[n].execute(a,{origin});
const make = name => call("storage.create",{name}).storage.id;
const bulk = ids => call("storage.bulkDelete",{ids});
const deletedCount = () => db.prepare("SELECT COUNT(*) n FROM storage WHERE deleted_at IS NOT NULL").get().n;
assert.equal(db.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE name='sync_change_log'").get().n, 0, "变更日志表已下线");
assert.deepEqual(defs["storage.bulkDelete"].input.required,["ids"]);
assert.equal(defs["storage.bulkDelete"].input.properties.ids.maxItems,500);
for (const ids of [undefined,null,"x",[null],[{}],[" "],[false],[Infinity],Array(501).fill("a")]) assert.throws(()=>bulk(ids),/ids/);
assert.deepEqual(bulk([]),{deleted:0,skipped:0,ids:[]});
const a=make("A"), b=make("B"), dead=make("Dead");
call("storage.delete",{id:dead});
let deleted=deletedCount(), ev=events.length;
assert.deepEqual(bulk([a,a," "+b+" ",dead,"missing","missing"]),{deleted:2,skipped:2,ids:[a,b]});
assert.equal(deletedCount()-deleted,2); assert.equal(events.length-ev,1);
deleted=deletedCount(); ev=events.length;
assert.deepEqual(bulk([a,b,dead]),{deleted:0,skipped:3,ids:[]});
assert.equal(deletedCount(),deleted); assert.equal(events.length,ev);
db.exec("CREATE TABLE tag(id TEXT PRIMARY KEY,name TEXT,deleted_at INTEGER); INSERT INTO tag VALUES('tag','Test',NULL); CREATE TABLE tag_mapping(id TEXT PRIMARY KEY,tag_id TEXT,item_id TEXT,item_type TEXT,created_at INTEGER,updated_at INTEGER,deleted_at INTEGER,rev INTEGER)");
tags=true;
const c=make("C"), d=make("D");
for(const id of [c,d]) call("storage.update",{id,tagIds:["tag"]});
db.prepare("INSERT INTO tag_mapping VALUES('foreign','tag',?,'site',1,1,NULL,1)").run(c);
const snapshot=()=>JSON.stringify([db.prepare("SELECT * FROM storage ORDER BY id").all(),db.prepare("SELECT * FROM tag_mapping ORDER BY id").all()]);
// 失败注入改到同一事务里真正写的表：storage 行先更新，再到 tag_mapping 软删映射。
const injections=[
  {name:"fail_bulk_storage", sql:"CREATE TRIGGER fail_bulk_storage BEFORE UPDATE ON storage WHEN NEW.id='"+d+"' BEGIN SELECT RAISE(ABORT,'bulk rollback'); END"},
  {name:"fail_bulk_mapping", sql:"CREATE TRIGGER fail_bulk_mapping BEFORE UPDATE ON tag_mapping WHEN NEW.item_id='"+d+"' BEGIN SELECT RAISE(ABORT,'bulk rollback'); END"},
];
for(const injection of injections) {
  const before=snapshot(); ev=events.length;
  db.exec(injection.sql);
  assert.throws(()=>bulk([c,d]),/bulk rollback/);
  assert.equal(snapshot(),before); assert.equal(events.length,ev);
  db.exec("DROP TRIGGER "+injection.name);
}
assert.deepEqual(bulk([c,d,dead]),{deleted:2,skipped:1,ids:[c,d]});
for(const id of [c,d]) {
  const row=db.prepare("SELECT * FROM storage WHERE id=?").get(id);
  assert.ok(row.deleted_at, "批量删除已写入 storage.deleted_at");
  assert.ok(row.rev>1, "批量删除已递增 rev");
  const mapping=db.prepare("SELECT * FROM tag_mapping WHERE item_type='storage' AND item_id=?").get(id);
  assert.ok(mapping && mapping.deleted_at, "批量删除已软删 storage 标签映射");
}
assert.equal(db.prepare("SELECT deleted_at FROM tag_mapping WHERE id='foreign'").get().deleted_at,null);
const e=make("E"); call("storage.update",{id:e,tagIds:["tag"]}); tags=false;
bulk([e]); assert.equal(db.prepare("SELECT deleted_at FROM tag_mapping WHERE item_id=?").get(e).deleted_at,null);
const f=make("F"); call("storage.bulkDelete",{ids:[f]},"sync"); assert.ok(db.prepare("SELECT deleted_at FROM storage WHERE id=?").get(f).deleted_at, "sync 来源同样写入业务行");
// Page boundary and list/search/tag consistency use the real action implementations.
tags=true;
for(let i=0;i<5;i++) call("storage.create",{name:"Page "+i,tagIds:["tag"]});
const args={pageSize:4,pageNumber:2,text:"Page",tagIds:["tag"]};
const last=call("storage.list",args); assert.equal(last.items.length,1);
bulk(last.items.map(r=>r.id));
const after=call("storage.list",args); assert.equal(after.pageNumber,1); assert.equal(after.pageSize,4); assert.equal(after.hasMore,false); assert.equal(after.total,4);
assert.equal(call("storage.list",{text:"Page"}).total,4);
assert.equal(call("storage.list",{tagIds:["tag"]}).total,4);
db.close(); console.log("PASS storage bulk: validation, dedupe, idempotency, business rows, mappings, two late-failure rollback paths, optional tags, sync origin, pagination/search/filter");
