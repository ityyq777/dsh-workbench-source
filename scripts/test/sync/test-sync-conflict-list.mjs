/**
 * 「冲突留档」的语义回归：v3 的 LWW 自动裁决，写进来的每条都带 resolved_at（自动处置时间），
 * 所以面板是留档而不是待办；用户可以显式清理留档，清理只删本地记录、不碰业务数据。
 *
 * 背景：面板曾经既把留档当待办列出来，又不显示内容，云端清空后用户仍看到一堆「冲突」。
 */
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openDb } from "../../../packages/core/lib/db.js";
import { monoNow } from "../../../packages/core/lib/db.js";
import { pruneStaleConflicts, writeConflict } from "../../../packages/core/lib/repo.js";
import {
  SyncClock,
  SyncEngine,
  listConflicts,
  pruneConflicts,
  resolveConflict,
} from "../../../packages/shell/lib/sync/sync.js";

const dir = mkdtempSync(join(tmpdir(), "wb-conflict-archive-"));
const file = join(dir, "workbench.db");
let db = openDb(file, "test");

try {
  // 两个业务行，其中一行写两次：按实体唯一，只留最新一条
  writeConflict(db, "task", "row-a", "push", "server", { id: "row-a", title: "A" }, { id: "row-a", title: "A2" }, 1000, 900);
  writeConflict(db, "task", "row-a", "pull", "server", { id: "row-a", title: "A3" }, { id: "row-a", title: "A4" }, 1200, 1100);
  writeConflict(db, "tag_mapping", "row-b", "push", "server", { id: "row-b" }, { id: "row-b" }, 1300, 800);

  let rows = listConflicts(db);
  assert.equal(rows.length, 2, "同一业务行只留一条，两个业务行都在留档里");
  const a = rows.find((r) => r.row_id === "row-a");
  assert.equal(JSON.parse(String(a.local_payload)).title, "A3", "留档内容是最后一次写入");
  assert.ok(a.resolved_at, "v3 自动裁决，写入时就有 resolved_at（自动处置时间）");

  const engine = new SyncEngine({
    db,
    domains: [],
    transport: {
      open: async () => ({ session_id: "s", server_time: 1, expires_at: 2 }),
      summary: async () => ({ ok: true, table: "", rows: [], next: null, has_more: false, count: 0, server_time: 1 }),
      rows: async () => ({ ok: true, table: "", rows: [], server_time: 1 }),
      push: async () => ({ ok: true, accepted: 0, results: [], server_time: 1 }),
      full: async () => ({ ok: true, table: "", count: 0, server_time: 1 }),
      close: async () => ({ ok: true }),
    },
    clock: new SyncClock(),
    userId: "owner",
    deviceId: "dev-a",
    epoch: "e1",
  });
  assert.equal(engine.status().conflicts, 2, "状态条数字与留档条数一致");

  // 逐条处置（改回/采用云端/忽略）：忽略即删除该条
  assert.equal(resolveConflict(db, Number(rows[0].id), "dismiss", Date.now()), true);
  assert.equal(listConflicts(db).length, 1, "忽略后这条留档消失");
  assert.equal(engine.status().conflicts, 1, "计数同步减少");

  // 清理留档：只删本地记录
  const remaining = listConflicts(db)[0];
  assert.ok(remaining.resolved_at, "剩下这条也是已自动处置的留档");
  const removed = pruneConflicts(db);
  assert.equal(removed, 1, "按已处置条件清理，返回删除条数");
  assert.equal(listConflicts(db).length, 0, "清理后留档为空");
  assert.equal(engine.status().conflicts, 0);

  // 留档清空不影响后续冲突：同一业务行再冲突仍会重新记录
  writeConflict(db, "task", "row-a", "push", "server", { id: "row-a", title: "again" }, { id: "row-a", title: "cloud" }, 2000, 1500);
  assert.equal(listConflicts(db).length, 1, "清理之后新的冲突照常记录");

  // 按轮次刷新：只清「本轮没再判过」的行，且只清本轮成功的表
  {
    const before = monoNow();
    writeConflict(db, "task", "round-a", "push", "server", { id: "round-a" }, { id: "round-a" }, 3000, 2500);
    writeConflict(db, "tag_mapping", "round-b", "push", "server", { id: "round-b" }, { id: "round-b" }, 3000, 2500);
    // 先前那条 row-a 写在水位之前 → 本轮没再判过，应被清掉；本轮写的两条保留
    assert.equal(pruneStaleConflicts(db, ["task", "tag_mapping"], before), 1, "只清水位之前、本轮没再判过的旧行");
    assert.equal(listConflicts(db).length, 2, "本轮判过的两条都还在");
    assert.equal(pruneStaleConflicts(db, ["task"], monoNow()), 1, "只清理传入表里、水位之前没再判过的旧行");
    const left = listConflicts(db).map((r) => r.row_id).sort();
    assert.deepEqual(left, ["round-b"], "未纳入本轮范围（tag_mapping）的留档不被误删");
    assert.equal(pruneStaleConflicts(db, [], monoNow()), 0, "没有成功表时一条都不清，避免抹掉排障线索");
    assert.equal(listConflicts(db).length, 1, "只剩未纳入本轮范围的那条，留给后面的重开库校验");
  }

  // 迁移不再一刀切删留档：重开库后记录仍在（由用户显式清理）
  db.close();
  db = openDb(file, "test");
  assert.equal(listConflicts(db).length, 1, "重开库不应悄悄清掉留档");
  db.close();

  console.log("冲突留档语义通过：按实体唯一、自动处置标记、忽略删除、显式清理、按轮次刷新、重开库不清档");
} finally {
  try { db.close(); } catch { /* 已关闭 */ }
  rmSync(dir, { recursive: true, force: true });
}
