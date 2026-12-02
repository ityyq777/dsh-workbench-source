// 残缺远端行不能拖垮整张表：历史上推送过只含部分列的 payload，
// 云端照存之后再拉回来会撞 NOT NULL，导致该表每轮同步都失败（tag_mapping 被 9 条
// 缺 created_at 的记录卡死）。这里覆盖三件事：
//   1) 推送：残缺日志 payload 用本机整行补齐，云端不再收到缺列行；
//   2) 落地：本机已有同 id 行时，缺失列用本机值补齐；
//   3) 兜底：确实补不齐的单行写死信跳过，其余行照常同步。
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { applyIncoming } from "../packages/shell/lib/sync/sync-incoming.js";
import { SyncEngine, SyncClock } from "../packages/shell/lib/sync/sync.js";

function database() {
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE sync_change_log(seq INTEGER PRIMARY KEY AUTOINCREMENT, table_name TEXT, row_id TEXT, op TEXT, payload TEXT, origin TEXT, updated_at INTEGER)");
  db.exec("CREATE TABLE sync_state(k TEXT PRIMARY KEY, v TEXT NOT NULL)");
  db.exec("CREATE TABLE sync_dead_letter(id INTEGER PRIMARY KEY AUTOINCREMENT, table_name TEXT, row_id TEXT, op TEXT, payload TEXT, error TEXT, attempts INTEGER DEFAULT 1, created_at INTEGER, updated_at INTEGER)");
  db.exec("CREATE TABLE note(id TEXT PRIMARY KEY, title TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER)");
  return db;
}

const binding = { domainId: "notes", table: { name: "note", mode: "row" } };

try {
  // 1) 本机有行、远端缺 created_at：补齐后正常落地，且保留本机的 created_at。
  const db = database();
  db.exec("INSERT INTO note(id,title,created_at,updated_at,deleted_at) VALUES('n1','旧标题',1000,1000,NULL)");
  const partialRemote = { id: "n1", title: "新标题", updated_at: 2000, deleted_at: null };
  const applied = applyIncoming(db, binding.table, partialRemote, 2000);
  assert.equal(applied, true, "缺列的远端行应能落地");
  const row = db.prepare("SELECT * FROM note WHERE id=?").get("n1");
  assert.equal(row.title, "新标题", "远端给的值优先");
  assert.equal(row.created_at, 1000, "远端没给的列用本机值补齐");

  // 2) 推送侧：日志 payload 残缺时用本机整行补齐，云端不再收到缺列行。
  db.exec("INSERT INTO note(id,title,created_at,updated_at,deleted_at) VALUES('n2','第二条',1500,1500,NULL)");
  db.prepare("INSERT INTO sync_change_log(table_name,row_id,op,payload,origin,updated_at) VALUES('note','n2','upsert',?,'ui',1500)")
    .run(JSON.stringify({ id: "n2", title: "第二条", updated_at: 1500, deleted_at: null }));
  let sent = [];
  const transport = {
    async open() { return { session_id: "s", server_time: Date.now(), expires_at: Date.now(), tables: {}, data_epoch: "e" }; },
    async push(body) {
      sent = sent.concat(body.changes);
      const last = body.changes[body.changes.length - 1];
      return { ok: true, results: body.changes.map((c) => ({ client_seq: c.client_seq, status: "ok" })), accepted_up_to: last.client_seq };
    },
    async pull() { return { ok: true, entries: [], next_cursors: {}, min_seq: 0, has_more: false }; },
    async snapshot() { return { ok: true, rows: [], version: 0, cursor: 0 }; },
    async full() { return { ok: true, version: 1, cursor: 0 }; },
    async close() { return { ok: true }; },
  };
  const engine = new SyncEngine({ db, domains: [{ id: "notes", sync: { tables: [binding.table] } }], transport, clock: new SyncClock(), userId: "u", deviceId: "d", epoch: "e" });
  await engine.syncRowTable("note", binding);
  const pushed = sent.find((c) => c.row_id === "n2");
  assert.ok(pushed, "n2 应被推送");
  assert.equal(pushed.payload.created_at, 1500, "残缺日志 payload 应被本机整行补齐后再推送");

  // 3) 兜底：本机没有该行、远端又缺 NOT NULL 列 → 写死信跳过，不抛异常。
  const before = db.prepare("SELECT COUNT(*) AS n FROM sync_dead_letter").get().n;
  const ok = engine.applyRemoteRow("note", binding, { id: "ghost", title: "幽灵行", updated_at: 3000, deleted_at: null }, 3000);
  assert.equal(ok, false, "补不齐的单行应返回 false 而不是抛错");
  const after = db.prepare("SELECT COUNT(*) AS n FROM sync_dead_letter").get().n;
  assert.equal(after, before + 1, "坏行要写死信留痕");
  const dead = db.prepare("SELECT * FROM sync_dead_letter ORDER BY id DESC LIMIT 1").get();
  assert.equal(dead.row_id, "ghost");
  assert.match(String(dead.error), /created_at|NOT NULL/i, "死信里要留下真实原因");
  assert.equal(db.prepare("SELECT * FROM note WHERE id=?").get("ghost"), undefined, "坏行不应被写入");

  db.close();
  console.log("残缺远端行兜底通过：推送补全、落地补列、坏行写死信不拖垮整表");
} catch (e) {
  console.error(e);
  process.exit(1);
}
