// 云端数据被清空后，宿主必须重建本机同步位点，否则历史行永远不会重传。
// 这里用一个假云端（内存里模拟 /v1/sync/*）走两轮同步：
//   第一轮：把本机数据推上去，云端清空（版本归零、换数据代次）；
//   第二轮：断言不报冲突、云端重新拿到全部行。
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { SCHEMA_SQL } from "../packages/core/lib/schema.js";
import { SyncEngine, SyncClock, SyncHttpError } from "../packages/shell/lib/sync/sync.js";
import { getSyncState, getSyncStateText } from "../packages/core/lib/repo.js";

/** 造一个只有一张行表的宿主库。 */
function hostDb() {
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA_SQL);
  db.exec("CREATE TABLE note(id TEXT PRIMARY KEY, title TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL DEFAULT 0, deleted_at INTEGER, rev INTEGER NOT NULL DEFAULT 1)");
  return db;
}

/**
 * 假云端：只实现宿主用到的最小协议。
 * 清空时把行、变更日志、表版本一起清掉，并换一个数据代次（真实云端的行为）。
 */
function fakeCloud() {
  const state = {
    epoch: "epoch-1",
    version: new Map(), // table -> 版本号
    log: [], // { server_seq, table_name, row_id, op, payload, updated_at, device_id }
    rows: new Map(), // table -> Map(rowId -> row)
    conflicts: 0,
  };
  const rowsOf = (table) => {
    if (!state.rows.has(table)) state.rows.set(table, new Map());
    return state.rows.get(table);
  };
  const bump = (table) => state.version.set(table, (state.version.get(table) ?? 0) + 1);
  return {
    state,
    transport: {
      async open() {
        const tables = {};
        for (const [name, version] of state.version) tables[name] = { version, mode: "row" };
        return { session_id: "s-" + Math.random(), server_time: Date.now(), expires_at: Date.now() + 60000, tables, data_epoch: state.epoch };
      },
      async push(body) {
        const results = [];
        let acceptedUpTo = 0;
        for (const change of body.changes) {
          const row = { ...(change.payload ?? {}), id: change.row_id };
          if (change.op === "delete" && row.deleted_at == null) row.deleted_at = change.updated_at;
          rowsOf(change.table_name).set(change.row_id, row);
          state.log.push({
            server_seq: state.log.length + 1,
            table_name: change.table_name,
            row_id: change.row_id,
            op: change.op,
            payload: row,
            updated_at: change.updated_at,
            device_id: body.device_id ?? "other",
          });
          bump(change.table_name);
          results.push({ client_seq: change.client_seq, status: "ok" });
          acceptedUpTo = Math.max(acceptedUpTo, Number(change.client_seq) || 0);
        }
        return { ok: true, results, accepted_up_to: acceptedUpTo };
      },
      async pull(body) {
        const table = Object.keys(body.cursors)[0];
        const cursor = Number(body.cursors[table]) || 0;
        const entries = state.log.filter((e) => e.table_name === table && e.server_seq > cursor);
        const next = entries.length ? entries[entries.length - 1].server_seq : cursor;
        return { ok: true, entries, next_cursors: { [table]: next }, min_seq: state.log.length ? 1 : 0, has_more: false };
      },
      async snapshot(body) {
        const table = body.table;
        const rows = [...rowsOf(table).values()].map((row) => ({ ...row }));
        return { ok: true, rows, version: state.version.get(table) ?? 0, cursor: state.log.length };
      },
      async full(body) {
        const table = body.table;
        const version = state.version.get(table) ?? 0;
        if (version !== Number(body.base_version ?? 0)) {
          state.conflicts += 1;
          throw new SyncHttpError(409, "version_conflict", "表版本已变化", { version });
        }
        const kept = rowsOf(table);
        for (const row of body.rows ?? []) kept.set(String(row.id), { ...row });
        bump(table);
        state.log.push({
          server_seq: state.log.length + 1,
          table_name: table,
          row_id: "*",
          op: "reset",
          payload: null,
          updated_at: Date.now(),
          device_id: body.device_id ?? "other",
        });
        return { ok: true, version: state.version.get(table), cursor: state.log.length };
      },
      async close() {
        return { ok: true };
      },
    },
  };
}

const domain = { id: "notes", sync: { id: "notes", tables: [{ name: "note", mode: "row" }] } };
const clock = new SyncClock();

function engineFor(db, cloud) {
  return new SyncEngine({ db, domains: [domain], transport: cloud.transport, clock, userId: "owner", deviceId: "dev-a", epoch: "client-epoch-1" });
}

const db = hostDb();
try {
  db.exec("INSERT INTO note(id,title,updated_at,deleted_at,rev) VALUES('n1','第一条',1000,NULL,1),('n2','第二条',1001,NULL,1),('n3','已删',1002,1002,2)");
  db.exec("INSERT INTO sync_change_log(table_name,row_id,op,payload,origin,updated_at) VALUES('note','n1','upsert',NULL,'ui',1000),('note','n2','upsert',NULL,'ui',1001),('note','n3','delete',NULL,'ui',1002)");

  const cloud = fakeCloud();
  const engine = engineFor(db, cloud);

  // 第一轮：本机数据推到云端，位点前移。
  const first = await engine.run();
  assert.deepEqual(first.failed_tables, [], "首轮同步不应有失败表");
  assert.equal(cloud.state.rows.get("note").size, 3, "首轮应推送全部 3 行");
  assert.equal(getSyncState(db, "push_after:owner:note") > 0, true, "首轮后 push_after 应前移");
  assert.equal(getSyncStateText(db, "backfill_done:owner:note"), "1", "首轮后应标记已回填");
  assert.equal(getSyncStateText(db, "cloud_data_epoch"), "epoch-1", "应记录云端数据代次");
  assert.equal(cloud.state.conflicts, 0, "同一代次内不应出现版本冲突");

  // 云端被清空：行、变更日志、表版本全清，数据代次换成新值。
  cloud.state.rows.clear();
  cloud.state.log.length = 0;
  cloud.state.version.clear();
  cloud.state.epoch = "epoch-2";

  // 第二轮：宿主应发现代次变化，重建位点并全量重传。
  const second = await engineFor(db, cloud).run();
  assert.deepEqual(second.failed_tables, [], "清空后同步不应报失败表（不能出现表版本冲突）");
  assert.equal(cloud.state.conflicts, 0, "代次变化后不应再撞 409 表版本冲突");
  assert.equal(getSyncStateText(db, "cloud_data_epoch"), "epoch-2", "应更新为新的云端数据代次");
  const restored = cloud.state.rows.get("note");
  assert.equal(restored.size, 3, "云端清空后应把 3 行历史数据全部补回");
  assert.equal(restored.get("n3").deleted_at, 1002, "删除墓碑也要能补回，避免已删行复活");
  assert.equal(restored.get("n1").title, "第一条");

  // 第三轮：代次不变，位点已重建，不应重复全量推送。
  const pushedBefore = db.prepare("SELECT COUNT(*) AS n FROM sync_change_log").get().n;
  const third = await engineFor(db, cloud).run();
  assert.deepEqual(third.failed_tables, []);
  assert.equal(cloud.state.rows.get("note").size, 3, "第三轮不应把云端数据打乱");
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM sync_change_log").get().n, pushedBefore, "第三轮不应新增本地变更");

  console.log("云端清空后重新全量同步通过：代次识别、位点重建、墓碑保留、无版本冲突");
} finally {
  db.close();
}
