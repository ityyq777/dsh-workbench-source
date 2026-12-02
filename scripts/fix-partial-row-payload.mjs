// 一次性修复：把历史日志里缺 created_at 的 tag_mapping 半行 payload 用本机整行补齐。
// 缺列的行被推到云端后再拉回来会撞 NOT NULL（code 侧已在 0.19.3 兜底，这里修数据本身，
// 让尚未重载的进程也不再报「部分表同步失败：tag_mapping」）。
// 默认 dry-run，--apply 才写入；写入前打印备份路径。
import { DatabaseSync } from "node:sqlite";
import { copyFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";

const APPLY = process.argv.includes("--apply");
const TABLE = "tag_mapping";
const localDbPath = join(homedir(), ".dsh/workbench/workbench.db");
const cloudDbPath = join(process.cwd(), "cloud-private/data/private-cloud.db");

const local = new DatabaseSync(localDbPath);
local.exec("PRAGMA busy_timeout=5000");
const localRows = new Map();
for (const r of local.prepare("SELECT id, created_at FROM " + TABLE).all()) localRows.set(r.id, Number(r.created_at));

function fill(payload, rowId) {
  const p = JSON.parse(payload);
  if (!p || typeof p !== "object") return null;
  if (p.created_at != null) return null;
  const created = localRows.get(String(p.id ?? rowId)) ?? Number(p.updated_at) ?? 0;
  return { filled: { ...p, created_at: created }, created };
}

// 1) 本机 sync_change_log
const logRows = local.prepare("SELECT seq, row_id, payload FROM sync_change_log WHERE table_name=?").all(TABLE);
const logFixes = [];
for (const r of logRows) {
  if (!r.payload) continue;
  const got = fill(r.payload, r.row_id);
  if (got) logFixes.push({ seq: r.seq, rowId: r.row_id, payload: JSON.stringify(got.filled), created: got.created });
}

// 2) 云端 row_states / change_log
const cloud = new DatabaseSync(cloudDbPath);
cloud.exec("PRAGMA busy_timeout=5000");
const stateRows = cloud.prepare("SELECT row_id, payload FROM row_states WHERE table_name=?").all(TABLE);
const stateFixes = [];
for (const r of stateRows) {
  const got = fill(r.payload, r.row_id);
  if (got) stateFixes.push({ rowId: r.row_id, payload: JSON.stringify(got.filled), created: got.created });
}
const cloudLogRows = cloud.prepare("SELECT server_seq, row_id, payload FROM change_log WHERE table_name=?").all(TABLE);
const cloudLogFixes = [];
for (const r of cloudLogRows) {
  if (!r.payload) continue;
  const got = fill(r.payload, r.row_id);
  if (got) cloudLogFixes.push({ seq: r.server_seq, payload: JSON.stringify(got.filled), created: got.created });
}

console.log(`本机日志待补 ${logFixes.length} 条；云端行待补 ${stateFixes.length} 条；云端日志待补 ${cloudLogFixes.length} 条`);
for (const f of logFixes.slice(0, 3)) console.log("  日志 seq", f.seq, "→ created_at", f.created);

if (!APPLY) {
  console.log("dry-run 结束，未写入任何数据（加 --apply 执行）");
  process.exit(0);
}
if (!logFixes.length && !stateFixes.length && !cloudLogFixes.length) {
  console.log("没有需要修复的记录，直接退出");
  process.exit(0);
}

const stamp = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
const localBackup = localDbPath + ".bak-created-at-" + stamp;
const cloudBackup = cloudDbPath + ".bak-created-at-" + stamp;
copyFileSync(localDbPath, localBackup);
copyFileSync(cloudDbPath, cloudBackup);
console.log("已备份：\n  " + localBackup + "\n  " + cloudBackup);

local.exec("BEGIN");
try {
  const up = local.prepare("UPDATE sync_change_log SET payload=? WHERE seq=?");
  for (const f of logFixes) up.run(f.payload, f.seq);
  local.exec("COMMIT");
} catch (e) {
  local.exec("ROLLBACK");
  throw e;
}

cloud.exec("BEGIN");
try {
  const upState = cloud.prepare("UPDATE row_states SET payload=? WHERE table_name=? AND row_id=?");
  for (const f of stateFixes) upState.run(f.payload, TABLE, f.rowId);
  const upLog = cloud.prepare("UPDATE change_log SET payload=? WHERE server_seq=?");
  for (const f of cloudLogFixes) upLog.run(f.payload, f.seq);
  cloud.exec("COMMIT");
} catch (e) {
  cloud.exec("ROLLBACK");
  throw e;
}

console.log(`已完成：本机 ${logFixes.length} 条、云端行 ${stateFixes.length} 条、云端日志 ${cloudLogFixes.length} 条`);
console.log("如需回滚：把上面的 .bak-created-at-<时间戳> 覆盖回原文件");
